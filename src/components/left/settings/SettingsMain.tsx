import { memo, useEffect } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { ApiDiamondsAmount } from '../../../api/types';
import { SettingsScreens } from '../../../types';

import { FAQ_URL, PRIVACY_URL } from '../../../config';
import { formatDiamondsAmount } from '../../../global/helpers/payments';
import {
  selectIsCurrentUserFrozen,
  selectIsGiveawayGiftsPurchaseAvailable,
  selectIsPremiumPurchaseBlocked,
} from '../../../global/selectors';
import { IS_ANDROID, IS_IOS } from '../../../util/browser/windowEnvironment';
import buildClassName from '../../../util/buildClassName';
import { formatDiamondsAsIcon } from '../../../util/localization/format';

import useAppLayout from '../../../hooks/useAppLayout';
import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';

import DiamondIcon from '../../common/icons/DiamondIcon';
import ChatExtra from '../../common/profile/ChatExtra';
import ProfileInfo from '../../common/profile/ProfileInfo';
import Island from '../../gili/layout/Island';
import Row, { RowDividerInset, RowIcon } from '../../gili/layout/Row';

import styles from './SettingsMain.module.scss';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

type StateProps = {
  sessionCount: number;
  currentUserId?: string;
  canBuyPremium?: boolean;
  isGiveawayAvailable?: boolean;
  isCurrentUserFrozen?: boolean;
  diamondsBalance?: ApiDiamondsAmount;
};

const SettingsMain = ({
  isActive,
  currentUserId,
  sessionCount,
  canBuyPremium,
  isGiveawayAvailable,
  isCurrentUserFrozen,
  diamondsBalance,
  onReset,
}: OwnProps & StateProps) => {
  const {
    loadMoreProfilePhotos,
    openPremiumModal,
    openUrl,
    openGiftRecipientPicker,
    openDiamondsBalanceModal,
    openSettingsScreen,
    openSettingsConfirmation,
  } = getActions();

  const lang = useLang();

  const { isMobile } = useAppLayout();
  const isMobileDevice = isMobile && (IS_IOS || IS_ANDROID);

  useEffect(() => {
    if (currentUserId) {
      loadMoreProfilePhotos({ peerId: currentUserId, isPreload: true });
    }
  }, [currentUserId]);

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  return (
    <div className={buildClassName(styles.root, 'settings-main-scroll', 'custom-scroll')}>
      <div className={styles.selfProfile}>
        {currentUserId && (
          <ProfileInfo
            peerId={currentUserId}
            isActive={Boolean(isActive)}
            canPlayVideo={Boolean(isActive)}
            isForSettings
          />
        )}
        {currentUserId && (
          <ChatExtra
            chatOrUserId={currentUserId}
            isInSettings
          />
        )}
      </div>
      <div className={styles.menuSection}>

        <Island>
          <Row
            before={<RowIcon name="account-filled" color="blue" />}
            title={lang('SettingsAccount')}
            subtitle={lang('SettingsAccountDesc')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.EditProfile })}
            testId="settings-account"
          />

          <Row
            before={<RowIcon name="settings-filled" color="orange" />}
            title={lang('AnsibleGeneralSettingsViewController')}
            subtitle={lang('SettingsGeneralDesc')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.General })}
            testId="settings-general"
          />

          <Row
            before={<RowIcon name="notifications-filled" color="red" />}
            title={lang('Notifications')}
            subtitle={lang('SettingsNotificationsDesc')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Notifications })}
            testId="settings-notifications"
          />

          <Row
            before={<RowIcon name="lock-filled" color="gray" />}
            title={lang('PrivacySettings')}
            subtitle={lang('SettingsPrivacyDesc')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Privacy })}
            testId="settings-privacy"
          />

          <Row
            before={<RowIcon name="piechart-filled" color="green" />}
            title={lang('DataSettings')}
            subtitle={lang('SettingsDataDesc')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.DataStorage })}
            testId="settings-data"
          />

          <Row
            before={<RowIcon name="folder-filled" color="blue" />}
            title={lang('Filters')}
            subtitle={lang('SettingsFoldersDesc')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Folders })}
            testId="settings-folders"
          />

          <Row
            before={<RowIcon name="animations-filled" color="purple" />}
            title={lang('MenuAnimations')}
            subtitle={lang('SettingsPerformanceDesc')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Performance })}
            testId="settings-animations"
          />

          <Row
            before={<RowIcon name="smile-filled" color="pink" />}
            title={lang('MenuStickers')}
            subtitle={lang('SettingsStickersDesc')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Stickers })}
            testId="settings-stickers"
          />

          <Row
            before={<RowIcon name="web-filled" color="purple" />}
            title={lang('Language')}
            subtitle={lang('SettingsLanguageDesc', { language: lang.languageInfo?.nativeName || lang.rawCode })}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Language })}
            testId="settings-language"
          />

          {!isMobileDevice && (
            <Row
              before={<RowIcon name="keyboard-filled" color="gray" />}
              title={lang('KeyboardShortcuts')}
              subtitle={lang('KeyboardShortcutsDesc')}
              dividerInset={RowDividerInset.IconCompact}
              onClick={() => openSettingsScreen({ screen: SettingsScreens.KeyboardShortcuts })}
            />
          )}

          <Row
            before={<RowIcon name="devices-filled" color="blue" />}
            title={lang('SessionsTitle')}
            subtitle={lang('SettingsSessionsDesc')}
            after={sessionCount > 0 ? sessionCount : undefined}
            afterClassName="settings-item__current-value"
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.ActiveSessions })}
            testId="settings-sessions"
          />
        </Island>

        <Island>
          {canBuyPremium && (
            <Row
              before={<DiamondIcon type="premium" size="big" />}
              title={lang('AnsiblePremium')}
              dividerInset={RowDividerInset.IconCompact}
              onClick={() => openPremiumModal()}
              testId="settings-premium"
            />
          )}

          <Row
            before={<DiamondIcon type="gold" size="big" />}
            title={lang('MenuDiamonds')}
            after={Boolean(diamondsBalance) && (
              <span className="settings-item__current-value">
                {formatDiamondsAsIcon(lang, formatDiamondsAmount(lang, diamondsBalance), {
                  asFont: true,
                  withIconLast: true,
                  className: styles.balanceDiamond,
                })}
              </span>
            )}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openDiamondsBalanceModal({})}
          />

          {isGiveawayAvailable && (
            <Row
              before={<RowIcon name="gift-filled" color="orange" />}
              title={lang('MenuSendGift')}
              dividerInset={RowDividerInset.IconCompact}
              onClick={() => openGiftRecipientPicker()}
            />
          )}
        </Island>

        <Island>
          <Row
            before={<RowIcon name="support-filled" color="red" />}
            title={lang('AskAQuestion')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openSettingsConfirmation({ confirmation: 'askQuestion' })}
          />
          <Row
            before={<RowIcon name="help-filled" color="blue" />}
            title={lang('MenuAnsibleFaq')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openUrl({ url: FAQ_URL })}
          />
          <Row
            before={<RowIcon name="privacy-policy-filled" color="green" />}
            title={lang('MenuPrivacyPolicy')}
            dividerInset={RowDividerInset.IconCompact}
            onClick={() => openUrl({ url: PRIVACY_URL })}
          />
        </Island>
      </div>
    </div>
  );
};

export default memo(withGlobal<OwnProps>(
  (global): Complete<StateProps> => {
    const { currentUserId } = global;
    const isGiveawayAvailable = selectIsGiveawayGiftsPurchaseAvailable(global);
    const diamondsBalance = global.stars?.balance;

    return {
      sessionCount: global.activeSessions.orderedHashes.length,
      currentUserId,
      canBuyPremium: !selectIsPremiumPurchaseBlocked(global),
      isGiveawayAvailable,
      isCurrentUserFrozen: selectIsCurrentUserFrozen(global),
      diamondsBalance,
    };
  },
)(SettingsMain));
