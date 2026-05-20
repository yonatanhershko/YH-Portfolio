import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Header from './Header';
import { track } from '@vercel/analytics';

// 1. Mock external packages so they don't break our tests
vi.mock('gsap', () => {
  const gsapMock = {
    registerPlugin: vi.fn(),
    set: vi.fn(),
    to: vi.fn(),
    context: vi.fn((cb) => {
      cb();
      return { revert: vi.fn() };
    }),
    timeline: vi.fn(() => ({
      fromTo: vi.fn().mockReturnThis(),
    })),
  };
  return {
    default: gsapMock,
    gsap: gsapMock,
  };
});

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    create: vi.fn(),
    refresh: vi.fn(),
  },
}));

vi.mock('gsap/ScrollToPlugin', () => ({
  ScrollToPlugin: {},
}));

vi.mock('@vercel/analytics', () => ({
  track: vi.fn(),
}));

describe('Header Component', () => {
  beforeEach(() => {
    // Clear localStorage and mocks before each test
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders the logo correctly', () => {
    render(<Header />);
    // Check that our logo text "YH" is rendered
    expect(screen.getByText('YH')).toBeInTheDocument();
  });

  it('renders all main navigation links', () => {
    render(<Header />);
    
    // Check that nav links exist (there are 2 sets: desktop and mobile)
    const homeElements = screen.getAllByText('Home');
    expect(homeElements).toHaveLength(2);
    expect(homeElements[0]).toBeInTheDocument();

    expect(screen.getAllByText('About')).toHaveLength(2);
    expect(screen.getAllByText('Works')).toHaveLength(2);
    expect(screen.getAllByText('Contact')).toHaveLength(2);
  });

  it('toggles mobile menu overlay when menu button is clicked', () => {
    const { container } = render(<Header />);
    
    // Select the hamburger menu toggle button by its alt text
    const menuToggle = screen.getByAltText('Menu');
    
    // The menu overlay is closed initially
    const mobileOverlay = container.querySelector('.mobile-menu-overlay');
    expect(mobileOverlay).not.toHaveClass('open');

    // Click it to open
    fireEvent.click(menuToggle);
    expect(mobileOverlay).toHaveClass('open');

    // Click it again to close
    fireEvent.click(menuToggle);
    expect(mobileOverlay).not.toHaveClass('open');
  });

  it('cycles the theme index when theme icon is clicked', () => {
    render(<Header />);

    const themeCircle = screen.getAllByAltText('Change theme')[0]; // First one is desktop theme changer
    
    // Click the theme circle to trigger cycleTheme
    fireEvent.click(themeCircle);

    // Verify localStorage was updated to theme "1"
    expect(localStorage.getItem('theme')).toBe('1');
    
    // Verify custom tracking event was logged
    expect(track).toHaveBeenCalledWith('Theme Changed', { themeIndex: 1 });
  });
});
