import {
  memo, useState,
} from '../../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../../global';

import type { TabState } from '../../../../global/types';

import { buildStarsAmount } from '../../../../global/helpers/payments';
import { selectDiamondsGiftResaleCommission } from '../../../../global/selectors';
import { formatCurrencyAsString } from '../../../../util/formatCurrency';
import { formatDiamondsAsIcon, formatDiamondsAsText } from '../../../../util/localization/format';

import useCurrentOrPrev from '../../../../hooks/useCurrentOrPrev';
import useLang from '../../../../hooks/useLang';
import useLastCallback from '../../../../hooks/useLastCallback';

import Button from '../../../ui/Button';
import InputText from '../../../ui/InputText';
import Modal from '../../../ui/Modal';

import styles from './GiftResalePriceComposerModal.module.scss';

export type OwnProps = {
  modal: TabState['giftResalePriceComposerModal'];
};

export type StateProps = {
  diamondsCommission?: number;
  diamondsResaleAmountMin: number;
  diamondsResaleAmountMax?: number;
  diamondsUsdWithdrawRate?: number;
};

const GiftResalePriceComposerModal = ({
  modal, diamondsCommission,
  diamondsResaleAmountMin, diamondsResaleAmountMax, diamondsUsdWithdrawRate,
}: OwnProps & StateProps) => {
  const {
    closeGiftResalePriceComposerModal,
    closeGiftInfoModal,
    updateStarGiftPrice,
    showNotification,
  } = getActions();
  const isOpen = Boolean(modal);
  const [priceText, setPriceText] = useState('');

  const renderingModal = useCurrentOrPrev(modal);
  const { gift: typeGift } = renderingModal || {};
  const isSavedGift = typeGift && 'gift' in typeGift;
  const savedGift = isSavedGift ? typeGift : undefined;
  const starsPrice = Number(priceText) || 0;
  const hasPrice = starsPrice > 0;

  const lang = useLang();

  const handleChangePrice = useLastCallback((e) => {
    const value: string = e.target.value;

    const number = parseFloat(value);
    const result = value === '' || Number.isNaN(number) ? undefined
      : diamondsResaleAmountMax ? Math.min(number, diamondsResaleAmountMax) : number;
    setPriceText(result?.toString() ?? '');
  });

  const handleClose = useLastCallback(() => {
    closeGiftResalePriceComposerModal();
  });

  const handleSellGift = useLastCallback(() => {
    if (!savedGift || savedGift.gift.type !== 'starGiftUnique' || !savedGift.inputGift || !hasPrice) return;
    closeGiftResalePriceComposerModal();
    closeGiftInfoModal();
    updateStarGiftPrice(
      {
        gift: savedGift.inputGift,
        price: buildStarsAmount(starsPrice),
      });
    showNotification({
      icon: 'sell-outline',
      message: {
        key: 'NotificationGiftIsSale',
        variables: {
          gift: lang('GiftUnique', { title: savedGift.gift.title, number: savedGift.gift.number }),
        },
      },
    });
  });
  const hasCommission = Boolean(diamondsCommission);
  const isPriceCorrect = hasPrice
    && starsPrice >= diamondsResaleAmountMin;

  return (
    <Modal
      isOpen={isOpen}
      title={lang('PriceInDiamonds')}
      hasCloseButton
      isSlim
      onClose={handleClose}
    >
      <div className={styles.inputPrice}>
        <InputText
          label={lang('EnterPriceInDiamonds')}
          onChange={handleChangePrice}
          value={priceText}
          inputMode="numeric"
          tabIndex={0}
          teactExperimentControlled
        />
      </div>

      <div className={styles.inputPriceDescription}>
        <span>
          {!isPriceCorrect && hasCommission && lang('DescriptionComposerGiftMinimumPrice', {
            diamonds: formatDiamondsAsText(lang, diamondsResaleAmountMin),
          }, {
            withMarkdown: true,
            withNodes: true,
          })}
          {isPriceCorrect && lang('DescriptionComposerGiftResalePrice',
            {
              diamonds: formatDiamondsAsText(lang, diamondsCommission
                ? Number((starsPrice * diamondsCommission).toFixed())
                : starsPrice),
            },
            {
              withMarkdown: true,
              withNodes: true,
            })}
        </span>

        {isPriceCorrect && Boolean(diamondsUsdWithdrawRate) && (
          <span className={styles.descriptionPrice}>
            {`≈ ${formatCurrencyAsString(
              starsPrice * diamondsUsdWithdrawRate,
              'USD',
              lang.code,
            )}`}
          </span>
        )}
      </div>

      <Button inline noForcedUpperCase disabled={!isPriceCorrect} onClick={handleSellGift}>
        {isPriceCorrect && lang('ButtonSellGift', {
          diamonds: formatDiamondsAsIcon(lang, starsPrice),
        }, { withNodes: true })}
        {!isPriceCorrect && lang('Sell')}
      </Button>
    </Modal>
  );
};

export default memo(withGlobal<OwnProps>(
  (global): Complete<StateProps> => {
    const diamondsCommission = selectDiamondsGiftResaleCommission(global);
    const diamondsResaleAmountMin = global.appConfig.diamondsStargiftResaleAmountMin || 0;
    const diamondsResaleAmountMax = global.appConfig.diamondsStargiftResaleAmountMax;

    const diamondsUsdWithdrawRateX1000 = global.appConfig.diamondsUsdWithdrawRateX1000;
    const diamondsUsdWithdrawRate = diamondsUsdWithdrawRateX1000 ? diamondsUsdWithdrawRateX1000 / 1000 : 1;

    return {
      diamondsCommission,
      diamondsResaleAmountMin,
      diamondsResaleAmountMax,
      diamondsUsdWithdrawRate,
    };
  },
)(GiftResalePriceComposerModal));
