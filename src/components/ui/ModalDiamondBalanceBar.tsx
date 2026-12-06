import { memo } from '../../lib/teact/teact';
import { getActions, withGlobal } from '../../global';

import type { ApiDiamondsAmount } from '../../api/types';

import { formatDiamondsAmount } from '../../global/helpers/payments';
import buildClassName from '../../util/buildClassName';
import { formatDiamondsAsIcon, NEXT_ARROW_REPLACEMENT } from '../../util/localization/format';

import useIsTopmostBalanceBarModal from '../../hooks/element/useIsTopmostBalanceBarModal';
import useLang from '../../hooks/useLang';
import useLastCallback from '../../hooks/useLastCallback';
import useShowTransition from '../../hooks/useShowTransition';

import Link from './Link';

import styles from './ModalDiamondBalanceBar.module.scss';

export type OwnProps = {
  isModalOpen?: true;
  onCloseAnimationEnd?: () => void;
};

export type StateProps = {
  diamondBalance?: ApiDiamondsAmount;
};

function ModalDiamondBalanceBar({
  diamondBalance,
  isModalOpen,
  onCloseAnimationEnd,
}: StateProps & OwnProps) {
  const {
    openDiamondsBalanceModal,
  } = getActions();

  const lang = useLang();
  const isOpen = isModalOpen ? Boolean(diamondBalance) : false;

  const {
    ref,
    shouldRender,
  } = useShowTransition({
    isOpen,
    onCloseAnimationEnd,
    withShouldRender: true,
  });

  const isTopmost = useIsTopmostBalanceBarModal(ref, Boolean(shouldRender && diamondBalance));

  const handleGetMoreDiamonds = useLastCallback(() => {
    openDiamondsBalanceModal({});
  });

  if (!shouldRender || !diamondBalance) {
    return undefined;
  }

  return (
    <div
      className={buildClassName(styles.root, !isTopmost && styles.hidden)}
      ref={ref}
    >
      <div>
        {lang('ModalDiamondsBalanceBarDescription', {
          diamonds: formatDiamondsAsIcon(lang, formatDiamondsAmount(lang, diamondBalance)),
        }, { withNodes: true, withMarkdown: true })}
      </div>
      <div>
        <Link className={styles.getMoreDiamondsLink} isPrimary onClick={handleGetMoreDiamonds}>
          {lang('GetMoreDiamondsLinkText', undefined, {
            withNodes: true,
            specialReplacement: NEXT_ARROW_REPLACEMENT,
          })}
        </Link>
      </div>
    </div>
  );
}

export default memo(withGlobal(
  (global): Complete<StateProps> => ({ diamondBalance: global.stars?.balance }),
)(ModalDiamondBalanceBar));
