import React from 'react';
import styled from 'styled-components';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

const LayoutContainer = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const Main = styled.main`
  display: flex;
  flex: 1;
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  background: ${({ theme }) => theme.colors.background};
`;

interface LayoutProps {
  children: React.ReactNode;
}

/**
 * Main layout component
 */
export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <LayoutContainer>
      <Header />
      <Main>
        <Sidebar />
        <Content>{children}</Content>
      </Main>
    </LayoutContainer>
  );
};
