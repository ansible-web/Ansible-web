import {
  memo, useEffect, useState,
} from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { ApiDiamondsAmount, ApiDraft, ApiTypeCurrencyAmount } from '../../../api/types';
import type { TabState } from '../../../global/types';
import { MAIN_THREAD_ID } from '../../../api/types';

import {
  STARS_CURRENCY_CODE,
} from '../../../config';
import { buildStarsAmount } from '../../../global/helpers/payments';
import { selectIsMonoforumAdmin } from '../../../global/selectors';
import { selectDraft } from '../../../global/selectors/threads';
import buildClassName from '../../../util/buildClassName';
import { formatShortDuration } from '../../../util/dates/duration';
import { formatCalendarDate, secondsToDate } from '../../../util/localization/dateFormat';
import {
  formatDiamondsAsIcon,
  formatDiamondsAsText,
} from '../../../util/localization/format';
import { getServerTime } from '../../../util/serverTime';

import useFlag from '../../../hooks/useFlag';
import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import CalendarModal from '../../common/CalendarModal';
import Icon from '../../common/icons/Icon';
import Button from '../../ui/Button';
import InputText from '../../ui/InputText';
import Modal from '../../ui/Modal';

import styles from './SuggestMessageModal.module.scss';

export type OwnProps = {
  modal: TabState['suggestMessageModal'];
};

type StateProps = {
  diamondBalance?: ApiDiamondsAmount;
  currentDraft?: ApiDraft;
  maxDiamondsAmount: number;
  minDiamondsAmount: number;
  ageMinSeconds: number;
  futureMin: number;
  futureMax: number;
  isMonoforumAdmin?: boolean;
};

// Add 1 minute if time is less than server min, to allow user to send the message
const FUTURE_TIME_ADJUSTMENT = 1 * 60;

const SuggestMessageModal = ({
  modal,
  diamondBalance,
  currentDraft,
  maxDiamondsAmount,
  minDiamondsAmount,
  ageMinSeconds,
  futureMin,
  futureMax,
  isMonoforumAdmin,
}: OwnProps & StateProps) => {
  const { closeSuggestMessageModal, updateDraftSuggestedPostInfo, openDiamondsBalanceModal } = getActions();
  const [isCalendarOpened, openCalendar, closeCalendar] = useFlag();

  const currentSuggestedPostInfo = currentDraft?.suggestedPostInfo;
  const currentReplyInfo = currentDraft?.replyInfo;
  const isInSuggestChangesMode = Boolean(currentReplyInfo);

  const [amountText, setAmountText] = useState(() => formatPriceText(currentSuggestedPostInfo?.price));
  const [scheduleDate, setScheduleDate] = useState<number | undefined>(
    currentSuggestedPostInfo?.scheduleDate
      ? currentSuggestedPostInfo.scheduleDate * 1000
      : undefined,
  );

  useEffect(() => {
    setAmountText(formatPriceText(currentSuggestedPostInfo?.price));
    setScheduleDate(currentSuggestedPostInfo?.scheduleDate
      ? currentSuggestedPostInfo.scheduleDate * 1000
      : undefined);
  }, [currentSuggestedPostInfo]);

  const lang = useLang();

  const starsAmount = Number(amountText) || 0;
  const hasAmount = starsAmount > 0;
  const now = getServerTime();
  const minAt = (now + futureMin) * 1000;
  const maxAt = (now + futureMax) * 1000;
  const defaultSelectedTime = (now + futureMin * 2) * 1000;

  const handleAmountChange = useLastCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    const number = parseFloat(value);
    const result = value === '' || Number.isNaN(number) ? undefined
      : Math.min(Math.max(number, 0), maxDiamondsAmount);

    setAmountText(result?.toString() ?? '');
  });

  const handleExpireDateChange = useLastCallback((date: Date) => {
    setScheduleDate(date.getTime());
    closeCalendar();
  });

  const handleAnytimeClick = useLastCallback(() => {
    setScheduleDate(undefined);
    closeCalendar();
  });

  const isUnsupportedPrice = Boolean(
    currentSuggestedPostInfo?.price && currentSuggestedPostInfo.price.currency !== STARS_CURRENCY_CODE,
  );
  const isBelowMin = hasAmount && starsAmount < minDiamondsAmount;

  const handleOffer = useLastCallback(() => {
    if (isBelowMin || isUnsupportedPrice) {
      return;
    }

    if (!isMonoforumAdmin && starsAmount > (diamondBalance?.amount || 0)) {
      openDiamondsBalanceModal({ topup: { balanceNeeded: starsAmount } });
      return;
    }

    updateDraftSuggestedPostInfo({
      price: buildStarsAmount(starsAmount),
      scheduleDate: scheduleDate
        ? Math.max(scheduleDate / 1000, getServerTime() + futureMin + FUTURE_TIME_ADJUSTMENT)
        : undefined,
    });

    closeSuggestMessageModal();
  });

  return (
    <Modal
      headerClassName={styles.modalHeader}
      isOpen={Boolean(modal)}
      onClose={closeSuggestMessageModal}
      isSlim
      isLowStackPriority
      hasCloseButton
      contentClassName={styles.content}
      title={isInSuggestChangesMode ? lang('TitleSuggestedChanges') : lang('TitleSuggestMessage')}
    >
      <div className={styles.form}>
        <div className={styles.section}>
          <InputText
            label={lang('InputPlaceholderPrice')}
            className={buildClassName(styles.input)}
            value={amountText}
            onChange={handleAmountChange}
            inputMode="numeric"
            tabIndex={0}
            teactExperimentControlled
          />
          <div className={styles.description}>
            {isBelowMin
              ? lang('DescriptionSuggestedPostMinimumOffer', {
                amount: formatDiamondsAsText(lang, minDiamondsAmount),
              }, { withNodes: true, withMarkdown: true })
              : lang('SuggestMessagePriceDescriptionDiamonds')}
          </div>
        </div>

        <div className={styles.section}>
          <div className={buildClassName(styles.input, 'input-group', 'touched')}>
            <input
              type="text"
              className={buildClassName('form-control', isCalendarOpened && 'focus')}
              value={scheduleDate
                ? formatCalendarDate(lang, secondsToDate(scheduleDate / 1000), { isShort: true, withTime: true })
                : lang('SuggestMessageAnytime')}
              autoComplete="off"
              onClick={openCalendar}
              onFocus={openCalendar}
              readOnly
            />
            <label>{lang('InputTitleSuggestMessageTime')}</label>
            <Icon name="down" className={styles.timeInputIcon} />
          </div>
          <div className={styles.description}>
            {lang('SuggestMessageTimeDescription', {
              hint: lang('SuggestMessageDateTimeHint'),
              duration: formatShortDuration(lang, ageMinSeconds, true),
            })}
          </div>
        </div>

        <CalendarModal
          isOpen={isCalendarOpened}
          isFutureMode
          withTimePicker
          minAt={minAt}
          maxAt={maxAt}
          onClose={closeCalendar}
          onSubmit={handleExpireDateChange}
          selectedAt={scheduleDate || defaultSelectedTime}
          submitButtonLabel={lang('Save')}
          secondButtonLabel={lang('SuggestMessageAnytime')}
          onSecondButtonClick={handleAnytimeClick}
          description={lang('SuggestMessageDateTimeHint')}
        />

        <Button
          className={styles.offerButton}
          onClick={handleOffer}
          disabled={isBelowMin || isUnsupportedPrice}
          inline
        >
          {isInSuggestChangesMode ? lang('ButtonUpdateTerms')
            : hasAmount ? lang('ButtonOfferAmount', {
              amount: formatDiamondsAsIcon(lang, starsAmount, { asFont: true }),
            }, {
              withNodes: true,
              withMarkdown: true,
            }) : lang('ButtonOfferFree')}
        </Button>
      </div>
    </Modal>
  );
};

function formatPriceText(price?: ApiTypeCurrencyAmount) {
  if (!price?.amount) return '';

  return price.currency === STARS_CURRENCY_CODE ? String(price.amount) : '';
}

export default memo(withGlobal<OwnProps>(
  (global, { modal }): Complete<StateProps> => {
    const diamondBalance = global.stars?.balance;
    const currentDraft = modal ? selectDraft(global, modal.chatId, MAIN_THREAD_ID) : undefined;

    const { appConfig } = global;
    const maxDiamondsAmount = appConfig.diamondsSuggestedPostAmountMax;
    const minDiamondsAmount = appConfig.diamondsSuggestedPostAmountMin;
    const ageMinSeconds = appConfig.diamondsSuggestedPostAgeMin;
    const futureMin = appConfig.diamondsSuggestedPostFutureMin;
    const futureMax = appConfig.diamondsSuggestedPostFutureMax;

    const isMonoforumAdmin = modal ? selectIsMonoforumAdmin(global, modal.chatId) : false;

    return {
      diamondBalance,
      currentDraft,
      maxDiamondsAmount,
      minDiamondsAmount,
      ageMinSeconds,
      futureMin,
      futureMax,
      isMonoforumAdmin,
    };
  },
)(SuggestMessageModal));
