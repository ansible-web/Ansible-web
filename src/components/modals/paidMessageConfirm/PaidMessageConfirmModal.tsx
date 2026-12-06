import { memo, useEffect, useState } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { ApiPeer } from '../../../api/types';
import type { TabState } from '../../../global/types';

import { PAID_MESSAGES_PURPOSE } from '../../../config';
import { getPeerTitle } from '../../../global/helpers/peers';
import { selectPeer, selectTabState } from '../../../global/selectors';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import PaymentMessageConfirmDialog from '../../common/PaymentMessageConfirmDialog';

export type OwnProps = {
  modal: NonNullable<TabState['paidMessageConfirmModal']>;
  isOpen: boolean;
};

type StateProps = {
  peer?: ApiPeer;
  starsBalance: number;
  isStarsBalanceModalOpen: boolean;
};

const PaidMessageConfirmModal = ({
  modal, isOpen, peer, starsBalance, isStarsBalanceModalOpen,
}: OwnProps & StateProps) => {
  const {
    closePaidMessageConfirmModal, sendConfirmedPaidMessage, setPaidMessageAutoApprove, openDiamondsBalanceModal,
  } = getActions();

  const lang = useLang();

  const [shouldAutoApprove, setShouldAutoApprove] = useState(false);
  const [modalWaitingForTopup, setModalWaitingForTopup] = useState<typeof modal>();
  const isWaitingForTopup = modalWaitingForTopup === modal;

  const { messagePriceInDiamonds, messagesCount } = modal;
  const totalStars = messagePriceInDiamonds * messagesCount;

  useEffect(() => {
    if (!modalWaitingForTopup || isStarsBalanceModalOpen) return;

    setModalWaitingForTopup(undefined);
    if (modalWaitingForTopup === modal && starsBalance >= totalStars) {
      sendConfirmedPaidMessage();
    }
  }, [modalWaitingForTopup, modal, isStarsBalanceModalOpen, starsBalance, totalStars]);

  const handleClose = useLastCallback(() => {
    closePaidMessageConfirmModal();
  });

  const handleConfirm = useLastCallback(() => {
    if (!isOpen || isWaitingForTopup) return;

    if (shouldAutoApprove) setPaidMessageAutoApprove();

    if (totalStars > starsBalance) {
      openDiamondsBalanceModal({ topup: { balanceNeeded: totalStars, purpose: PAID_MESSAGES_PURPOSE } });
      setModalWaitingForTopup(modal);
      return;
    }

    sendConfirmedPaidMessage();
  });

  return (
    <PaymentMessageConfirmDialog
      isOpen={isOpen && !isWaitingForTopup}
      onClose={handleClose}
      userName={peer && getPeerTitle(lang, peer)}
      messagePriceInDiamonds={messagePriceInDiamonds}
      messagesCount={messagesCount}
      shouldAutoApprove={shouldAutoApprove}
      setAutoApprove={setShouldAutoApprove}
      confirmHandler={handleConfirm}
    />
  );
};

export default memo(withGlobal<OwnProps>((global, { modal }): Complete<StateProps> => {
  return {
    peer: selectPeer(global, modal.chatId),
    starsBalance: global.stars?.balance.amount || 0,
    isStarsBalanceModalOpen: Boolean(selectTabState(global).diamondsBalanceModal),
  };
})(PaidMessageConfirmModal));
