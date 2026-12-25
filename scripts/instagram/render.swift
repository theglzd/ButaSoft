// Takes the pictures and the video of posts.html with the system browser engine. Run through build.ts.
import AVFoundation
import WebKit

let args = CommandLine.arguments, page = URL(fileURLWithPath: args[1]), root = URL(fileURLWithPath: args[2]), out = args[3], ids = args[4].split(separator: ",").map(String.init), video = args[5] == "video"
let W = 1080, FPS = 30, SECONDS = Double(args[6])!

@MainActor final class Job: NSObject, WKNavigationDelegate {
  let view = WKWebView(frame: NSRect(x: 0, y: 0, width: W, height: 1920))
  let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: W, height: 1920), styleMask: .borderless, backing: .buffered, defer: false)
  func start() { window.contentView = view; view.navigationDelegate = self; view.loadFileURL(page, allowingReadAccessTo: root) }
  func webView(_ v: WKWebView, didFinish n: WKNavigation!) { Task { do { try await run() } catch { print("failed:", error); exit(1) }; exit(0) } }

  func shot(_ height: Int) async throws -> CGImage {
    let c = WKSnapshotConfiguration(); c.rect = CGRect(x: 0, y: 0, width: W, height: height); c.afterScreenUpdates = true
    let image = try await view.takeSnapshot(configuration: c); var r = CGRect(origin: .zero, size: image.size)
    return image.cgImage(forProposedRect: &r, context: nil, hints: nil)!
  }
  func run() async throws {
    _ = try await view.callAsyncJavaScript("await document.fonts.ready; for (const f of document.fonts) await f.load().catch(() => {}); return 1", contentWorld: .page)
    for id in ids {
      _ = try await view.callAsyncJavaScript("show(id); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); return 1", arguments: ["id": id], contentWorld: .page)
      let png = NSBitmapImageRep(cgImage: try await shot(id == "reel" ? 1920 : 1350)).representation(using: .png, properties: [:])!
      try png.write(to: URL(fileURLWithPath: "\(out)/\(id).png"))
    }
    if video { try await film() }
  }
  func film() async throws {
    let url = URL(fileURLWithPath: "\(out)/reel.mp4"); try? FileManager.default.removeItem(at: url)
    let writer = try AVAssetWriter(outputURL: url, fileType: .mp4)
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: 1920, AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 9_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel],
      AVVideoColorPropertiesKey: [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2]])
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: 1920])
    writer.add(input); writer.startWriting(); writer.startSession(atSourceTime: .zero)
    _ = try await view.callAsyncJavaScript("show('reel'); return 1", contentWorld: .page)
    for i in 0..<Int(SECONDS * Double(FPS)) {
      _ = try await view.callAsyncJavaScript("frame(t); return 1", arguments: ["t": Double(i) / Double(FPS)], contentWorld: .page)
      let image = try await shot(1920)
      while !input.isReadyForMoreMediaData { try await Task.sleep(nanoseconds: 5_000_000) }
      var buffer: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer); let b = buffer!
      CVPixelBufferLockBaseAddress(b, [])
      let ctx = CGContext(data: CVPixelBufferGetBaseAddress(b), width: W, height: 1920, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(b), space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
      ctx.interpolationQuality = .high; ctx.draw(image, in: CGRect(x: 0, y: 0, width: W, height: 1920)); CVPixelBufferUnlockBaseAddress(b, [])
      adaptor.append(b, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: CMTimeScale(FPS)))
    }
    input.markAsFinished(); await writer.finishWriting(); print("video:", writer.status == .completed ? "ok" : String(describing: writer.error))
  }
}
let app = NSApplication.shared; app.setActivationPolicy(.prohibited)
let job = MainActor.assumeIsolated { let j = Job(); j.start(); return j }
app.run()
