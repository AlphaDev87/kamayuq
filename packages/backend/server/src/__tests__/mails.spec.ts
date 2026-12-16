import { readFileSync } from 'node:fs';

import { pretty } from '@react-email/render';
import test from 'ava';

import { normalizeSMTPHeloHostname } from '../core/mail/utils';
import { Renderers } from '../mails';
import { TEST_DOC, TEST_USER } from '../mails/common';
import { withBrandFonts } from '../mails/components/font';

test('should render emails', async t => {
  for (const render of Object.values(Renderers)) {
    // @ts-expect-error use [PreviewProps]
    const content = await render();
    t.snapshot(await pretty(content.html), content.subject);
  }
});

// Kamayuq: el servidor nativo descarta en silencio los mails sin clase
// (`unmapped_mail_name`). Cada mail nuevo tiene que estar en ese mapeo.
test('every mail has a delivery class in the native runtime', t => {
  const config = readFileSync(
    new URL('../../../native/src/runtime/config.rs', import.meta.url),
    'utf8'
  );
  const mapped = new Set(
    [...config.matchAll(/^\s*\("(\w+)", "\w+"\),$/gm)].map(match => match[1])
  );
  const missing = Object.keys(Renderers).filter(
    name => name !== 'TestMail' && !mapped.has(name)
  );
  t.deepEqual(missing, []);
});

test('should render mention email with empty doc title', async t => {
  const content = await Renderers.Mention({
    user: TEST_USER,
    doc: {
      ...TEST_DOC,
      title: '',
    },
  });
  t.snapshot(await pretty(content.html), content.subject);
});

test('should normalize valid SMTP HELO hostnames', t => {
  t.is(normalizeSMTPHeloHostname('mail.example.com'), 'mail.example.com');
  t.is(normalizeSMTPHeloHostname(' localhost '), 'localhost');
  t.is(normalizeSMTPHeloHostname('[127.0.0.1]'), '[127.0.0.1]');
  t.is(normalizeSMTPHeloHostname('[IPv6:2001:db8::1]'), '[IPv6:2001:db8::1]');
});

test('should reject invalid SMTP HELO hostnames', t => {
  t.is(normalizeSMTPHeloHostname(), undefined);
  t.is(normalizeSMTPHeloHostname(''), undefined);
  t.is(normalizeSMTPHeloHostname('  '), undefined);
  t.is(normalizeSMTPHeloHostname('AFFiNE Server'), undefined);
  t.is(normalizeSMTPHeloHostname('-example.com'), undefined);
  t.is(normalizeSMTPHeloHostname('example-.com'), undefined);
  t.is(normalizeSMTPHeloHostname('example..com'), undefined);
  t.is(normalizeSMTPHeloHostname('[bad host]'), undefined);
  t.is(normalizeSMTPHeloHostname('[foo]'), undefined);
  t.is(normalizeSMTPHeloHostname('[IPv6:foo]'), undefined);
});

test('should add brand fonts with an absolute url', t => {
  const html = withBrandFonts(
    '<html><head><title>x</title></head><body></body></html>',
    'https://kamayuq.example/'
  );
  t.regex(
    html,
    /<style>@font-face\{font-family:'Alegreya';font-style:normal;[^<]*url\('https:\/\/kamayuq\.example\/fonts\/Alegreya-Variable\.woff2'\)/
  );
  t.true(html.indexOf('<style>') < html.indexOf('</head>'));
  t.is(withBrandFonts('<p>sin head</p>', 'https://x'), '<p>sin head</p>');
});
