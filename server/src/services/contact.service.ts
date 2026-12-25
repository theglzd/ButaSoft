import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { ContactMessage, Service, SiteSettings } from '../models/index.js';
import { contactNotification } from '../templates/contactNotification.js';
import { invalid } from '../utils/errors.js';
import type { ContactInput } from '../validators/access.js';

const MIN_FILL_MS = 2500;
const mailer = env.SMTP_URL ? nodemailer.createTransport(env.SMTP_URL) : null;

export async function submitContact(input: ContactInput) {
  const { website, elapsed, consent: _consent, service, ...data } = input;
  // Bots get the same answer as people, so they learn nothing. Nothing is stored.
  if (website || (elapsed !== undefined && elapsed < MIN_FILL_MS)) return;
  const chosen = service ? await Service.findOne({ _id: service, status: 'published' }).lean() : null;
  if (service && !chosen) throw invalid({ service: 'invalid' });
  const doc = await ContactMessage.create({ ...data, service: chosen?._id ?? null, consentAt: new Date() });
  // The message is already saved, so a mail failure must not fail the request.
  notify(doc, (chosen?.title as any)?.az ?? '').catch((err) => logger.error({ err }, 'contact notification failed'));
}

async function notify(doc: any, serviceTitle: string) {
  if (!mailer) return;
  const to = (await SiteSettings.findById('site').lean())?.notificationEmail;
  if (to) await mailer.sendMail({ from: env.MAIL_FROM || to, to, replyTo: { name: doc.name, address: doc.email }, ...contactNotification(doc, serviceTitle, env.SITE_URL) });
}
