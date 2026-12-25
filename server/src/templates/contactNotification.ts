/** Plain text on purpose: visitor input is never interpreted as markup in an inbox. */
export const contactNotification = (m: { name: string; email: string; company?: string; budget?: string; message: string; _id: unknown }, service: string, siteUrl: string) => ({
  subject: `Yeni müraciət: ${m.name.replace(/[\r\n]+/g, ' ')}`,
  text: [`Ad: ${m.name}`, `E-poçt: ${m.email}`, m.company && `Şirkət: ${m.company}`, service && `Xidmət: ${service}`, m.budget && `Büdcə: ${m.budget}`, '', m.message, '', `${siteUrl}/admin/messages/${m._id}`].filter((l) => l !== undefined && l !== '' || l === '').join('\n'),
});
