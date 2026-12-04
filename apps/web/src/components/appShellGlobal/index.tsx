import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { buildPath } from '@/utils/buildPath';
import {
  BackButton,
  Brand,
  BrandMark,
  BrandName,
  BrandTag,
  Container,
  Eyebrow,
  Layout,
  LogoutButton,
  Main,
  MenuButton,
  MobileOverlay,
  NavIndex,
  NavItem,
  NavList,
  NavSection,
  Sidebar,
  SidebarFooter,
  Topbar,
  TopbarActions,
  TopbarLeft,
  TopbarTitle,
  TopbarTitleGroup,
  UserBadge,
} from './style';
import type { IAppShellGlobalProps } from './types';

export function AppShellGlobal({
  title,
  eyebrow = 'Storyforge · Plataforma',
  actions,
  hideSidebar = false,
  onBack,
  backLabel = '← Voltar',
  children,
}: IAppShellGlobalProps) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = () => {
    closeSidebar();
    signOut();
    navigate(buildPath('login'), { replace: true });
  };

  return (
    <Layout $alwaysDrawer={hideSidebar}>
      {!hideSidebar ? (
        <>
          <MobileOverlay $isOpen={sidebarOpen} onClick={closeSidebar} />
          <Sidebar $isOpen={sidebarOpen} aria-label="Menu principal">
            <Brand>
              <BrandMark>S</BrandMark>
              <div>
                <BrandName>Storyforge</BrandName>
                <BrandTag>Mundo persistente</BrandTag>
              </div>
            </Brand>

            <NavSection>Menu</NavSection>
            <NavList>
              <NavItem to={buildPath('home')} end onClick={closeSidebar}>
                <NavIndex>01</NavIndex>
                Histórias
              </NavItem>
              <NavItem to={buildPath('studio')} onClick={closeSidebar}>
                <NavIndex>02</NavIndex>
                Estúdio
              </NavItem>
              <NavItem to={buildPath('profile')} onClick={closeSidebar}>
                <NavIndex>03</NavIndex>
                Perfil
              </NavItem>
            </NavList>

            {user ? (
              <SidebarFooter>
                <UserBadge>
                  <strong>{user.displayName}</strong>
                  <small>@{user.login}</small>
                </UserBadge>
                <LogoutButton type="button" onClick={handleLogout}>
                  Trocar conta / Sair
                </LogoutButton>
              </SidebarFooter>
            ) : null}
          </Sidebar>
        </>
      ) : null}

      <Main>
        <Container>
          <Topbar>
            <TopbarLeft>
              {hideSidebar && onBack ? (
                <BackButton type="button" onClick={onBack}>
                  {backLabel}
                </BackButton>
              ) : !hideSidebar ? (
                <MenuButton
                  type="button"
                  aria-label="Abrir navegação"
                  onClick={() => setSidebarOpen((prev) => !prev)}
                >
                  ☰
                </MenuButton>
              ) : null}
              <TopbarTitleGroup>
                <Eyebrow>{eyebrow}</Eyebrow>
                <TopbarTitle>{title}</TopbarTitle>
              </TopbarTitleGroup>
            </TopbarLeft>
            {actions ? <TopbarActions>{actions}</TopbarActions> : null}
          </Topbar>

          {children}
        </Container>
      </Main>
    </Layout>
  );
}
