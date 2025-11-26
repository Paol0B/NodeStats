import React from 'react';
import styled from 'styled-components';
import { FiHome, FiSettings } from 'react-icons/fi';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setSelectedView } from '../../store/slices/uiSlice';

const SidebarContainer = styled.aside<{ isOpen: boolean }>`
  background: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  width: ${({ isOpen }) => (isOpen ? '250px' : '0')};
  min-height: calc(100vh - 73px);
  transition: width 0.3s ease;
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadows.small};
`;

const Nav = styled.nav`
  padding: ${({ theme }) => theme.spacing.md};
`;

const NavItem = styled.button<{ active?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  border: none;
  background: ${({ theme, active }) =>
    active ? theme.colors.primary : 'transparent'};
  color: ${({ theme, active }) =>
    active ? '#fff' : theme.colors.text};
  border-radius: ${({ theme }) => theme.borderRadius.small};
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  margin-bottom: ${({ theme }) => theme.spacing.sm};
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme, active }) =>
      active ? theme.colors.primary : theme.colors.backgroundSecondary};
  }
`;

const NavIcon = styled.span`
  display: flex;
  align-items: center;
`;

/**
 * Sidebar navigation component
 */
export const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { sidebarOpen, selectedView } = useAppSelector((state) => state.ui);

  return (
    <SidebarContainer isOpen={sidebarOpen}>
      <Nav>
        <NavItem
          active={selectedView === 'dashboard'}
          onClick={() => dispatch(setSelectedView('dashboard'))}
        >
          <NavIcon>
            <FiHome size={20} />
          </NavIcon>
          Dashboard
        </NavItem>
        
        <NavItem
          active={selectedView === 'configuration'}
          onClick={() => dispatch(setSelectedView('configuration'))}
        >
          <NavIcon>
            <FiSettings size={20} />
          </NavIcon>
          Configuration
        </NavItem>
      </Nav>
    </SidebarContainer>
  );
};
