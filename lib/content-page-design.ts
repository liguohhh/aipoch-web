export function isTeamPage(pathname: string) {
  return pathname === '/team' || pathname === '/pricing'
}

/** Pages using the shared editorial Figma navigation and footer styles. */
export function usesContentPageDesign(pathname: string): boolean {
  return (
    pathname === '/leaderboard' ||
    pathname.startsWith('/benchmark/') ||
    /^\/leaderboard\/items\/[^/]+$/.test(pathname) ||
    /^\/guides\/[^/]+$/.test(pathname) ||
    /^\/agent-skills\/(?!list$)[^/]+$/.test(pathname)
  )
}
