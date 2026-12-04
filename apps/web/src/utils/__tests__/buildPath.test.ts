import { buildPath } from '../buildPath';

describe('buildPath', () => {
  it('returns static route path', () => {
    expect(buildPath('home')).toBe('/');
    expect(buildPath('studio')).toBe('/studio');
    expect(buildPath('profile')).toBe('/profile');
  });

  it('interpolates dynamic route params', () => {
    expect(buildPath('play', { sessionId: 'session-123' })).toBe('/play/session-123');
    expect(buildPath('studioEdit', { storyId: 'story-abc' })).toBe('/studio/story-abc');
  });
});
