import { Button } from '@affine/component';
import { AffineOtherPageLayout } from '@affine/component/affine-other-page-layout';
import {
  AuthContainer,
  AuthContent,
  AuthHeader,
  AuthInput,
  SignInPageContainer,
} from '@affine/component/auth-components';
import { Captcha } from '@affine/core/components/sign-in/captcha';
import {
  CaptchaService,
  DefaultServerService,
} from '@affine/core/modules/cloud';
import {
  type AccessRequestWorkspacesQuery,
  accessRequestWorkspacesQuery,
  requestAccessMutation,
} from '@affine/graphql';
import { useI18n } from '@affine/i18n';
import { FrameworkScope, useLiveData, useService } from '@toeverything/infra';
import { useCallback, useEffect, useState } from 'react';

import * as styles from './style.css';

// Kamayuq (#35): formulario público para pedir acceso a un espacio de trabajo.

type OpenWorkspace =
  AccessRequestWorkspacesQuery['accessRequestWorkspaces'][number];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RequestAccessForm = () => {
  const t = useI18n();
  const server = useService(DefaultServerService).server;
  const captchaService = useService(CaptchaService);
  const needCaptcha = useLiveData(captchaService.needCaptcha$);
  const verifyToken = useLiveData(captchaService.verifyToken$);
  const challenge = useLiveData(captchaService.challenge$);

  const [workspaces, setWorkspaces] = useState<OpenWorkspace[] | null>(null);
  const [workspaceId, setWorkspaceId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    server
      .gql({ query: accessRequestWorkspacesQuery })
      .then(({ accessRequestWorkspaces }) => {
        setWorkspaces(accessRequestWorkspaces);
        if (accessRequestWorkspaces.length === 1) {
          setWorkspaceId(accessRequestWorkspaces[0].id);
        }
      })
      .catch(() => setWorkspaces([]));
  }, [server]);

  const submit = useCallback(async () => {
    setError(null);
    if (!workspaceId) {
      return setError(t['com.affine.access-request.form.error.workspace']());
    }
    if (name.trim().length < 2) {
      return setError(t['com.affine.access-request.form.error.name']());
    }
    if (!EMAIL.test(email.trim())) {
      return setError(t['com.affine.access-request.form.error.email']());
    }
    if (needCaptcha && !verifyToken) return;
    setSending(true);
    try {
      await server.gql({
        query: requestAccessMutation,
        variables: {
          input: {
            workspaceId,
            name: name.trim(),
            email: email.trim(),
            reason: reason.trim() || null,
          },
        },
        context: {
          headers: verifyToken
            ? {
                'x-captcha-token': verifyToken,
                ...(challenge ? { 'x-captcha-challenge': challenge } : {}),
                'x-captcha-provider': challenge ? 'hashcash' : 'turnstile',
              }
            : {},
        },
      });
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t['com.affine.access-request.form.error.generic']()
      );
      captchaService.revalidate();
    } finally {
      setSending(false);
    }
  }, [
    captchaService,
    challenge,
    email,
    name,
    needCaptcha,
    reason,
    server,
    t,
    verifyToken,
    workspaceId,
  ]);

  const backLink = (
    <a className={styles.back} href="/sign-in">
      {t['com.affine.access-request.form.back']()}
    </a>
  );

  if (sent) {
    return (
      <AuthContainer>
        <AuthHeader title={t['com.affine.access-request.sent.title']()} />
        <AuthContent>
          <p className={styles.text}>
            {t['com.affine.access-request.sent.description']()}
          </p>
          <p className={styles.hint}>
            {t['com.affine.access-request.sent.spam']()}
          </p>
          {backLink}
        </AuthContent>
      </AuthContainer>
    );
  }

  if (workspaces && workspaces.length === 0) {
    return (
      <AuthContainer>
        <AuthHeader title={t['com.affine.access-request.form.title']()} />
        <AuthContent>
          <p className={styles.text}>
            {t['com.affine.access-request.form.closed']()}
          </p>
          {backLink}
        </AuthContent>
      </AuthContainer>
    );
  }

  return (
    <AuthContainer>
      <AuthHeader
        title={t['com.affine.access-request.form.title']()}
        subTitle={t['com.affine.access-request.form.subtitle']()}
      />
      <AuthContent>
        <form
          onSubmit={event => {
            event.preventDefault();
            submit().catch(console.error);
          }}
        >
          {workspaces && workspaces.length > 1 ? (
            <label className={styles.field}>
              {t['com.affine.access-request.form.workspace']()}
              <select
                className={styles.control}
                value={workspaceId}
                onChange={event => setWorkspaceId(event.target.value)}
                data-testid="access-request-workspace"
              >
                <option value="">
                  {t['com.affine.access-request.form.workspace.placeholder']()}
                </option>
                {workspaces.map(workspace => (
                  <option key={workspace.id} value={workspace.id}>
                    {workspace.name}
                  </option>
                ))}
              </select>
            </label>
          ) : workspaces?.length === 1 ? (
            <p className={styles.text}>
              {t['com.affine.access-request.form.single']({
                workspace: workspaces[0].name,
              })}
            </p>
          ) : null}

          <AuthInput
            label={t['com.affine.access-request.form.name']()}
            value={name}
            onChange={setName}
            autoComplete="name"
            maxLength={100}
            data-testid="access-request-name"
          />
          <AuthInput
            label={t['com.affine.settings.email']()}
            placeholder={t['com.affine.auth.sign.email.placeholder']()}
            value={email}
            onChange={setEmail}
            type="email"
            autoComplete="email"
            maxLength={200}
            data-testid="access-request-email"
          />
          <label className={styles.field}>
            {t['com.affine.access-request.form.reason']()}
            <textarea
              className={styles.textarea}
              value={reason}
              onChange={event => setReason(event.target.value)}
              maxLength={1000}
              data-testid="access-request-reason"
            />
          </label>

          {error ? <div className={styles.error}>{error}</div> : null}
          {needCaptcha && !verifyToken ? <Captcha /> : null}

          <Button
            style={{ width: '100%' }}
            size="extraLarge"
            variant="primary"
            block
            loading={sending}
            disabled={sending || !workspaces || (needCaptcha && !verifyToken)}
            data-testid="access-request-submit"
          >
            {t['com.affine.access-request.form.submit']()}
          </Button>
        </form>
        {backLink}
      </AuthContent>
    </AuthContainer>
  );
};

export const Component = () => {
  const server = useService(DefaultServerService).server;
  return (
    <AffineOtherPageLayout>
      <SignInPageContainer>
        <div style={{ maxWidth: '400px', width: '100%', zIndex: 1 }}>
          <FrameworkScope scope={server.scope}>
            <RequestAccessForm />
          </FrameworkScope>
        </div>
      </SignInPageContainer>
    </AffineOtherPageLayout>
  );
};
