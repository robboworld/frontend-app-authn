/**
 * Copyright (C) 2026 Robbo <https://robbo.ru>
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Part of the Robbo Open edX distribution. See NOTICE at repository root.
 */
import React, { useMemo } from 'react';

import { getConfig } from '@edx/frontend-platform';
import { defineMessages, useIntl } from '@edx/frontend-platform/i18n';

const messages = defineMessages({
  backLink: {
    id: 'robbo.auth.backLink',
    defaultMessage: 'Back',
    description: 'Text link on the sign-in and sign-up pages that returns to the site page the user came from',
  },
});

const AUTH_PATH_RE = /^\/(authn\/)?(login|register|reset|password_reset)(\/|$)/;

const originOf = (url) => {
  try {
    return new URL(url, window.location.href).origin;
  } catch (e) {
    return null;
  }
};

/**
 * Where «Назад» leads: the site page the user came from (document.referrer of this document, so
 * switching between the «Вход» / «Регистрация» tabs does not change it), else the home page.
 * history.back() is not used: the tabs push history entries, and back would only switch the tab.
 */
const getBackHref = () => {
  const { LMS_BASE_URL, MARKETING_SITE_BASE_URL } = getConfig();
  const home = MARKETING_SITE_BASE_URL || LMS_BASE_URL || '/';
  const siteOrigins = [window.location.href, LMS_BASE_URL, MARKETING_SITE_BASE_URL]
    .filter(Boolean)
    .map(originOf);
  try {
    const referrer = new URL(document.referrer);
    if (siteOrigins.includes(referrer.origin) && !AUTH_PATH_RE.test(referrer.pathname)) {
      return referrer.href;
    }
  } catch (e) {
    // No referrer (opened directly, or the browser hides it): go to the home page.
  }
  return home;
};

/** Text link back to the site on the standalone sign-in / sign-up pages. */
const RobboBackLink = () => {
  const { formatMessage } = useIntl();
  const href = useMemo(getBackHref, []);

  return (
    <a className="robbo-auth-back-link" href={href}>
      <span className="robbo-auth-back-link__arrow" aria-hidden="true">←</span>
      {formatMessage(messages.backLink)}
    </a>
  );
};

export default RobboBackLink;
