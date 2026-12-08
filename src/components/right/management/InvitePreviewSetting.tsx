import { useEffect, useState } from '../../../lib/teact/teact';

import { callApi } from '../../../api/gramjs';
import type { ApiChat } from '../../../api/types';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import Row, { RowDividerInset, RowIcon } from '../../gili/layout/Row';
import Switch from '../../gili/primitives/Switch';

export default function InvitePreviewSetting({ chat }: { chat: ApiChat }) {
  const lang = useLang();
  const [isEnabled, setEnabled] = useState<boolean>();
  const [isBusy, setBusy] = useState(true);
  const [hasFailed, setFailed] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    void read();
    async function read() {
      try {
        const value = await callApi('getInvitePreview', { chat });
        if (isCurrent) {
          setEnabled(value);
          setFailed(value === undefined);
        }
      } catch {
        if (isCurrent) setFailed(true);
      } finally {
        if (isCurrent) setBusy(false);
      }
    }
    return () => { isCurrent = false; };
  }, [chat.id]);

  const handleClick = useLastCallback(async () => {
    if (isBusy) return;
    setBusy(true);
    try {
      const value = hasFailed || isEnabled === undefined
        ? await callApi('getInvitePreview', { chat })
        : await callApi('setInvitePreview', { chat, enabled: !isEnabled });
      setEnabled(value);
      setFailed(value === undefined);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  });

  return (
    <Row
      before={<RowIcon name="link" />}
      title={lang('ChannelInvitePreviewTitle')}
      subtitle={hasFailed ? lang('SomethingWentWrong') : lang('ChannelInvitePreviewHelp')}
      after={isEnabled !== undefined && <Switch id="invite-preview" checked={isEnabled} />}
      dividerInset={RowDividerInset.IconCompact}
      disabled={isBusy}
      onClick={handleClick}
    />
  );
}
