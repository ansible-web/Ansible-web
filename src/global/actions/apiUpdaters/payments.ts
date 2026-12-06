import type { ActionReturnType } from '../../types';

import { formatCurrencyAsString } from '../../../util/formatCurrency';
import { getTranslationFn } from '../../../util/localization';
import { getPeerTitle } from '../../helpers/peers';
import { addActionHandler, getGlobal, setGlobal } from '../../index';
import {
  removeGiftInfoOriginalDetails,
  updateGiftAuctionState,
  updateGiftAuctionUserState,
  updateStarsBalance,
} from '../../reducers';
import { updateTabState } from '../../reducers/tabs';
import { selectPeer, selectTabState } from '../../selectors';

addActionHandler('apiUpdate', (global, actions, update): ActionReturnType => {
  switch (update['@type']) {
    case 'updatePaymentStateCompleted': {
      const { paymentState, tabId } = update;
      const form = paymentState.form!;
      const { invoice } = form;

      const { totalAmount, currency } = invoice;
      const inputInvoice = paymentState.inputInvoice;
      if (inputInvoice?.type === 'stars') {
        actions.closeDiamondsBalanceModal({ tabId });
        actions.showNotification({
          message: {
            key: 'DiamondsAcquiredInfo',
            variables: {
              count: inputInvoice.stars,
            },
            options: {
              withNodes: true,
              withMarkdown: true,
              renderTextFilters: ['br', 'links'],
              pluralValue: inputInvoice.stars,
            },
          },
          title: {
            key: 'DiamondsAcquired',
            options: { withNodes: true, withMarkdown: true, renderTextFilters: ['br', 'links'] },
          },
          icon: 'diamond',
          tabId,
        });
        actions.requestConfetti({ withDiamonds: true, tabId });
      } else if (inputInvoice?.type === 'giftcode') {
        const giftModalState = selectTabState(global, tabId).giftModal;

        if (giftModalState && inputInvoice?.userIds[0] === giftModalState.forPeerId) {
          actions.showNotification({
            message: {
              key: 'GiftSent',
            },
            tabId,
          });
          actions.requestConfetti({ withDiamonds: true, tabId });
          actions.closeGiftModal({ tabId });
        }
      } else {
        actions.showNotification({
          tabId,
          message: {
            key: 'PaymentInfoHint',
            variables: {
              amount: formatCurrencyAsString(totalAmount, currency, getTranslationFn().code),
              title: form.title,
            },
            options: { withNodes: true, withMarkdown: true, renderTextFilters: ['br', 'links'] },
          },
        });
      }

      setGlobal(global);

      break;
    }

    case 'updateStarPaymentStateCompleted': {
      const { paymentState, tabId } = update;
      const { inputInvoice, subscriptionInfo, form } = paymentState;
      if (inputInvoice?.type === 'chatInviteSubscription' && subscriptionInfo) {
        const amount = subscriptionInfo.subscriptionPricing!.amount;

        actions.showNotification({
          tabId,
          title: {
            key: 'DiamondsSubscriptionCompleted',
            options: { withNodes: true, withMarkdown: true, renderTextFilters: ['br', 'links'] },
          },
          message: {
            key: 'DiamondsSubscriptionCompletedText',
            variables: {
              amount,
              channel: subscriptionInfo.title,
            },
            options: { withNodes: true, withMarkdown: true, renderTextFilters: ['br', 'links'], pluralValue: amount },
          },
          icon: 'diamond',
        });
      }

      if (form?.invoice.subscriptionPeriod) {
        const amount = form.invoice.totalAmount;
        actions.showNotification({
          tabId,
          title: {
            key: 'DiamondsSubscriptionCompleted',
            options: { withNodes: true, withMarkdown: true, renderTextFilters: ['br', 'links'] },
          },
          message: {
            key: 'DiamondsSubscriptionCompletedText',
            variables: {
              amount,
              channel: form.title,
            },
            options: { withNodes: true, withMarkdown: true, renderTextFilters: ['br', 'links'], pluralValue: amount },
          },
          icon: 'diamond',
        });
      }

      if (inputInvoice?.type === 'giftcode') {
        if (!inputInvoice.userIds) {
          return;
        }
        const giftModalState = selectTabState(global, tabId).giftModal;

        if (giftModalState && inputInvoice.userIds[0] === giftModalState.forPeerId) {
          actions.showNotification({
            message: {
              key: 'DiamondsGiftCompleted',
            },
            tabId,
          });
          actions.requestConfetti({ withDiamonds: true, tabId });
          actions.closeGiftModal({ tabId });
        }
      }

      if (inputInvoice?.type === 'premiumGiftStars') {
        const giftModalState = selectTabState(global, tabId).giftModal;

        if (giftModalState && inputInvoice.userId === giftModalState.forPeerId) {
          actions.showNotification({
            message: {
              key: 'DiamondsGiftCompleted',
            },
            tabId,
          });
          actions.requestConfetti({ withDiamonds: true, tabId });
          actions.closeGiftModal({ tabId });
        }
      }

      if (inputInvoice?.type === 'starsgift') {
        if (!inputInvoice.userId) {
          return;
        }
        const diamondsModalState = selectTabState(global, tabId).diamondsGiftModal;

        if (diamondsModalState?.isOpen && inputInvoice.userId === diamondsModalState.forUserId) {
          global = updateTabState(global, {
            diamondsGiftModal: {
              ...diamondsModalState,
              isCompleted: true,
            },
          }, tabId);
        }
      }

      if (inputInvoice?.type === 'stargift') {
        if (!inputInvoice.peerId) {
          return;
        }

        const diamondGiftModalState = selectTabState(global, tabId).giftModal;

        if (diamondGiftModalState && inputInvoice.peerId === diamondGiftModalState.forPeerId) {
          actions.showNotification({
            message: {
              key: 'DiamondsGiftCompleted',
            },
            tabId,
          });
          actions.reloadPeerSavedGifts({ peerId: diamondGiftModalState.forPeerId });
          actions.requestConfetti({ withDiamonds: true, tabId });
          actions.closeGiftModal({ tabId });
        }
      }

      if (inputInvoice?.type === 'stargiftResale') {
        const diamondGiftModalState = selectTabState(global, tabId).giftInfoModal;

        if (diamondGiftModalState) {
          const { craftSlotIndex, gift } = diamondGiftModalState;
          const actualGift = 'gift' in gift ? gift.gift : gift;
          const giftId = actualGift.type === 'starGiftUnique' ? actualGift.id : undefined;

          actions.showNotification({
            message: {
              key: 'DiamondsGiftBought',
            },
            tabId,
          });
          if (diamondGiftModalState.peerId) {
            actions.reloadPeerSavedGifts({ peerId: diamondGiftModalState.peerId });
          }
          actions.reloadPeerSavedGifts({ peerId: inputInvoice.peerId });
          actions.requestConfetti({ withDiamonds: true, tabId });

          if (craftSlotIndex !== undefined && giftId) {
            actions.selectPurchasedGiftForCraft({ giftId, slotIndex: craftSlotIndex, tabId });
          }

          actions.closeGiftInfoModal({ tabId });
        }
      }

      if (inputInvoice?.type === 'stargiftUpgrade' && global.currentUserId) {
        actions.reloadPeerSavedGifts({ peerId: global.currentUserId });
      }

      if (inputInvoice?.type === 'stargiftDropOriginalDetails') {
        global = getGlobal();
        global = removeGiftInfoOriginalDetails(global, tabId);
        setGlobal(global);

        actions.closeGiftDescriptionRemoveModal({ tabId });
        actions.showNotification({
          message: { key: 'RemoveGiftDescriptionSuccessMessage' },
          tabId,
        });

        if (global.currentUserId) {
          actions.reloadPeerSavedGifts({ peerId: global.currentUserId });
        }
      }

      if (inputInvoice?.type === 'stargiftPrepaidUpgrade') {
        actions.reloadPeerSavedGifts({ peerId: inputInvoice.peerId });

        const lang = getTranslationFn();
        const peer = selectPeer(global, inputInvoice.peerId);
        const peerTitle = peer ? getPeerTitle(lang, peer) : undefined;

        actions.showNotification({
          icon: 'gift',
          title: { key: 'GiftUpgradeSentTitle' },
          message: {
            key: 'GiftUpgradeSentMessage',
            variables: { user: peerTitle },
          },
          tabId,
        });
      }

      if (inputInvoice?.type === 'stargiftAuctionBid') {
        const giftAuction = global.giftAuctionByGiftId?.[inputInvoice.giftId];
        const giftsPerRound = giftAuction?.gift.giftsPerRound;

        actions.showNotification({
          icon: 'auction-filled',
          title: {
            key: inputInvoice.isUpdateBid ? 'GiftAuctionBidIncreasedTitle' : 'GiftAuctionBidPlacedTitle',
          },
          message: {
            key: 'GiftAuctionBidPlacedMessage',
            variables: { count: giftsPerRound },
          },
          tabId,
        });

        if (giftAuction) {
          actions.loadGiftAuction({ giftId: inputInvoice.giftId });
        }
      }

      break;
    }

    case 'updateStarsBalance': {
      global = updateStarsBalance(global, update.balance);

      setGlobal(global);

      actions.loadDiamondStatus();
      break;
    }

    case 'updateStarGiftAuctionState': {
      const { giftId, state } = update;

      global = updateGiftAuctionState(global, giftId, state);

      setGlobal(global);
      break;
    }

    case 'updateStarGiftAuctionUserState': {
      const { giftId, userState } = update;

      if (!global.giftAuctionByGiftId?.[giftId]) {
        actions.loadActiveGiftAuctions();
        return;
      }

      global = updateGiftAuctionUserState(global, giftId, userState);

      setGlobal(global);
      break;
    }

    case 'updateStarGiftCraftFail': {
      Object.values(global.byTabId).forEach(({ id: tabId }) => {
        const modal = selectTabState(global, tabId).giftCraftModal;
        if (modal) {
          global = updateTabState(global, {
            giftCraftModal: {
              ...modal,
              craftResult: { success: false },
            },
          }, tabId);
        }
      });
      setGlobal(global);
      break;
    }
  }
});
