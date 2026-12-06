import { memo, useCallback } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { ApiDiamondsAmount } from '../../../api/types';
import type { TabState } from '../../../global/types';

import { STARS_CURRENCY_CODE } from '../../../config';
import { getCurrentTabId } from '../../../util/establishMultitabRole';
import { formatCurrencyAmountAsText } from '../../../util/localization/format';

import useLang from '../../../hooks/useLang';

import ConfirmDialog from '../../ui/ConfirmDialog';

export type OwnProps = {
  modal: TabState['priceConfirmModal'];
};

type StateProps = {
  diamondBalance?: ApiDiamondsAmount;
};

const PriceConfirmModal = ({
  modal,
  diamondBalance,
}: OwnProps & StateProps) => {
  const actions = getActions();

  const lang = useLang();

  const handleConfirm = useCallback(() => {
    if (!modal?.directInfo) {
      actions.closePriceConfirmModal();
      return;
    }

    const { newAmount } = modal;
    if (newAmount.currency !== STARS_CURRENCY_CODE || !diamondBalance) {
      actions.closePriceConfirmModal();
      return;
    }

    if (diamondBalance.amount < newAmount.amount) {
      actions.openDiamondsBalanceModal({
        tabId: getCurrentTabId(),
      });
      actions.closePriceConfirmModal();
      return;
    }

    actions.sendDiamondPaymentForm({
      directInfo: modal.directInfo,
      tabId: getCurrentTabId(),
    });
    actions.closePriceConfirmModal();
  }, [modal, diamondBalance, actions]);

  const handleClose = useCallback(() => {
    actions.closePriceConfirmModal();
  }, [actions]);

  if (!modal || modal.newAmount.currency !== STARS_CURRENCY_CODE) {
    return undefined;
  }

  return (
    <ConfirmDialog
      isOpen={Boolean(modal)}
      onClose={handleClose}
      title={lang('PriceChanged')}
      confirmHandler={handleConfirm}
      confirmLabel={lang('PayNewPrice')}
    >
      <p>
        {lang('PriceChangedText', {
          originalAmount: formatCurrencyAmountAsText(lang, modal.originalAmount),
          newAmount: formatCurrencyAmountAsText(lang, modal.newAmount),
        }, {
          withMarkdown: true,
          withNodes: true,
        })}
      </p>
    </ConfirmDialog>
  );
};

export default memo(withGlobal<OwnProps>((global): Complete<StateProps> => {
  const diamondBalance = global.stars?.balance;

  return {
    diamondBalance,
  };
},
)(PriceConfirmModal));
