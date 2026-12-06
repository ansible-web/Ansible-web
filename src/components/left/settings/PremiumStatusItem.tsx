import { memo } from '../../../lib/teact/teact';
import { getActions } from '../../../global';

import type { ApiPremiumSection } from '../../../api/types';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import DiamondIcon from '../../common/icons/DiamondIcon';
import Island, { IslandDescription } from '../../gili/layout/Island';
import Row, { RowDividerInset, RowIcon } from '../../gili/layout/Row';

type OwnProps = {
  premiumSection?: ApiPremiumSection;
};

function PremiumStatusItem({ premiumSection }: OwnProps) {
  const { openPremiumModal } = getActions();
  const lang = useLang();
  const handleOpenPremiumModal = useLastCallback(() => openPremiumModal({ initialSection: premiumSection }));

  return (
    <>
      <Island>
        <Row
          before={<RowIcon><DiamondIcon className="icon" type="premium" size="big" /></RowIcon>}
          title={lang('PrivacyLastSeenPremium')}
          dividerInset={RowDividerInset.IconRegular}
          onClick={handleOpenPremiumModal}
        />
      </Island>
      <IslandDescription dir={lang.isRtl ? 'rtl' : undefined}>
        {lang('MessagesPrivacyPremiumAbout')}
      </IslandDescription>
    </>
  );
}

export default memo(PremiumStatusItem);
