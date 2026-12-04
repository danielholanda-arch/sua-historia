import styled from 'styled-components';
import { NavLink } from 'react-router-dom';
import type { ISidebarStateProps } from './types';

export const Layout = styled.div<{ $alwaysDrawer?: boolean }>`
  display: ${({ $alwaysDrawer }) => ($alwaysDrawer ? 'block' : 'grid')};
  grid-template-columns: 236px minmax(0, 1fr);
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.background};

  ${({ theme }) => theme.media.tablet} {
    display: block;
  }
`;

export const MobileOverlay = styled.div<ISidebarStateProps>`
  display: ${({ $alwaysDrawer, $isOpen }) => ($alwaysDrawer && $isOpen ? 'block' : 'none')};
  position: fixed;
  inset: 0;
  background: ${({ theme }) => theme.colors.overlay};
  z-index: 19;

  ${({ theme }) => theme.media.tablet} {
    display: ${({ $isOpen }) => ($isOpen ? 'block' : 'none')};
  }
`;

export const Sidebar = styled.aside<ISidebarStateProps>`
  background: ${({ theme }) => theme.colors.sidebar};
  border-right: 1px solid ${({ theme }) => theme.colors.line};
  padding: ${({ theme }) => theme.spacing.md}px;
  position: ${({ $alwaysDrawer }) => ($alwaysDrawer ? 'fixed' : 'sticky')};
  left: 0;
  top: 0;
  width: ${({ $alwaysDrawer }) => ($alwaysDrawer ? '260px' : 'auto')};
  max-width: 82vw;
  height: 100vh;
  overflow-y: auto;
  z-index: 20;
  display: flex;
  flex-direction: column;
  transform: ${({ $alwaysDrawer, $isOpen }) =>
    $alwaysDrawer ? `translateX(${$isOpen ? '0' : '-104%'})` : 'none'};
  transition: transform 0.2s ease;
  box-shadow: ${({ $alwaysDrawer, $isOpen, theme }) =>
    $alwaysDrawer && $isOpen ? theme.shadows.drawer : 'none'};

  ${({ theme }) => theme.media.tablet} {
    position: fixed;
    left: 0;
    top: 0;
    width: 268px;
    max-width: 82vw;
    transform: translateX(${({ $isOpen }) => ($isOpen ? '0' : '-104%')});
    box-shadow: ${({ theme }) => theme.shadows.drawer};
  }
`;

export const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: 4px 6px ${({ theme }) => theme.spacing.md}px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
`;

export const BrandMark = styled.div`
  width: 34px;
  height: 34px;
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  display: grid;
  place-items: center;
  background: ${({ theme }) => theme.colors.panel3};
  color: ${({ theme }) => theme.colors.primaryLight};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-weight: 700;
  font-size: 16px;
  flex-shrink: 0;
`;

export const BrandName = styled.strong`
  display: block;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
  letter-spacing: -0.2px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.primaryLight};
`;

export const BrandTag = styled.small`
  display: block;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 9px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`;

export const NavSection = styled.div`
  padding: ${({ theme }) => theme.spacing.md}px 8px ${({ theme }) => theme.spacing.xs}px;
  color: ${({ theme }) => theme.colors.primary};
  letter-spacing: 1.4px;
  font-size: 10px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  text-transform: uppercase;
`;

export const NavList = styled.nav`
  display: grid;
  gap: 4px;
`;

export const NavItem = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 10px;
  color: ${({ theme }) => theme.colors.textSoft};
  padding: 8px 10px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.panel3};
    color: ${({ theme }) => theme.colors.text};
  }

  &.active {
    background: ${({ theme }) => theme.colors.panel3};
    color: ${({ theme }) => theme.colors.primaryLight};
    box-shadow: inset 2px 0 ${({ theme }) => theme.colors.primary};
  }
`;

export const NavIndex = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  width: 20px;

  ${NavItem}.active & {
    color: ${({ theme }) => theme.colors.teal};
  }
`;

export const SidebarFooter = styled.div`
  margin-top: auto;
  padding-top: ${({ theme }) => theme.spacing.md}px;
  border-top: 1px solid ${({ theme }) => theme.colors.line};
  display: grid;
  gap: 8px;
`;

export const UserBadge = styled.div`
  display: grid;
  gap: 2px;
  padding: 6px 8px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.panel3};
  border: 1px solid ${({ theme }) => theme.colors.line};

  strong {
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.primaryLight};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  small {
    font-size: 10px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export const LogoutButton = styled.button`
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: transparent;
  color: ${({ theme }) => theme.colors.textSoft};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 6px 10px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  text-align: center;
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.red};
    color: ${({ theme }) => theme.colors.red};
  }
`;

export const Main = styled.main`
  width: 100%;
  min-width: 0;
`;

export const Container = styled.div`
  width: 100%;
  max-width: 100%;
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.lg}px ${({ theme }) => theme.spacing.xl}px;

  ${({ theme }) => theme.media.tablet} {
    padding: 0 ${({ theme }) => theme.spacing.md}px ${({ theme }) => theme.spacing.lg}px;
  }

  ${({ theme }) => theme.media.mobile} {
    padding: 0 ${({ theme }) => theme.spacing.sm}px ${({ theme }) => theme.spacing.md}px;
  }
`;

export const Topbar = styled.header`
  position: sticky;
  top: 0;
  z-index: 15;
  background: ${({ theme }) => theme.colors.panel3};
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  margin: 0 -${({ theme }) => theme.spacing.lg}px ${({ theme }) => theme.spacing.md}px;
  padding: ${({ theme }) => theme.spacing.xs}px ${({ theme }) => theme.spacing.lg}px;
  flex-wrap: wrap;

  ${({ theme }) => theme.media.tablet} {
    margin: 0 -${({ theme }) => theme.spacing.md}px ${({ theme }) => theme.spacing.md}px;
    padding: ${({ theme }) => theme.spacing.xs}px ${({ theme }) => theme.spacing.md}px;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 0;
    margin: 0 -${({ theme }) => theme.spacing.sm}px ${({ theme }) => theme.spacing.sm}px;
    padding: ${({ theme }) => theme.spacing.xs}px ${({ theme }) => theme.spacing.sm}px;
    gap: ${({ theme }) => theme.spacing.xs}px;
  }
`;

export const TopbarLeft = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  min-width: 0;
  flex: 1;

  ${({ theme }) => theme.media.mobile} {
    display: contents;
  }
`;

export const TopbarTitleGroup = styled.div`
  min-width: 0;

  ${({ theme }) => theme.media.mobile} {
    order: 3;
    flex: 0 0 100%;
    width: 100%;
  }
`;

export const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) => theme.colors.keyBg};
  color: ${({ theme }) => theme.colors.primaryLight};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 5px 10px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  white-space: nowrap;
  flex-shrink: 0;
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.text};
  }

  ${({ theme }) => theme.media.mobile} {
    order: 1;
    padding: 5px 9px;
  }
`;

export const MenuButton = styled.button`
  display: none;
  align-items: center;
  justify-content: center;
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) => theme.colors.keyBg};
  color: ${({ theme }) => theme.colors.primaryLight};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 6px 10px;
  font-size: 14px;
  line-height: 1;

  ${({ theme }) => theme.media.tablet} {
    display: inline-flex;
  }

  ${({ theme }) => theme.media.mobile} {
    order: 1;
    padding: 5px 9px;
  }
`;

export const Eyebrow = styled.div`
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 10px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};

  ${({ theme }) => theme.media.mobile} {
    font-size: 9px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const TopbarTitle = styled.h1`
  margin: 1px 0 0;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ theme }) => theme.fontSizes.lg}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.primaryLight};
  line-height: 1.25;

  ${({ theme }) => theme.media.mobile} {
    font-size: 15px;
  }
`;

export const TopbarActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs}px;
  flex-wrap: wrap;

  ${({ theme }) => theme.media.mobile} {
    order: 2;
    margin-left: auto;
    gap: 6px;

    button {
      padding: 5px 9px;
      font-size: ${({ theme }) => theme.fontSizes.xs}px;
    }
  }
`;
