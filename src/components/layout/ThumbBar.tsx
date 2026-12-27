import { useLocation } from 'react-router-dom';
import { getPrimaryCta } from '@/config/selectors';
import { ButtonLink } from '@/components/ui/Button';

/** Phone-only bar at the bottom of the screen: the two most useful actions, within thumb reach. */
export function ThumbBar() {
  const { pathname } = useLocation();
  const primary = getPrimaryCta();
  const onMenu = pathname === '/menu';
  return (
    <div className="thumb-bar">
      <ButtonLink to={onMenu ? '/' : '/menu'} variant="ghost">
        {onMenu ? 'Home' : 'Menu'}
      </ButtonLink>
      <ButtonLink to={primary.to} variant="melon">
        {primary.label}
      </ButtonLink>
    </div>
  );
}
