export type RouteMatchMode = 'exact' | 'prefix';

export interface BreadcrumbTrailItem {
  readonly label: string;
  readonly href?: string;
}

export interface BreadcrumbRouteRule {
  readonly pattern: string;
  readonly label: string;
  readonly routable?: boolean;
  readonly omitFromTrail?: boolean;
}

export interface ResolveBreadcrumbsOptions {
  readonly rootLabel?: string;
  readonly rootHref?: string;
  readonly dynamicLabels?: Readonly<Record<string, string>>;
}

/**
 * Normalizes a route pathname by trimming query/hash fragments and redundant trailing slashes.
 */
export function normalizeRoutePath(pathname: string): string {
  const pathOnly = pathname.split(/[?#]/, 1)[0] ?? '/';
  if (!pathOnly || pathOnly === '/') {
    return '/';
  }
  const withLeadingSlash = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
  return withLeadingSlash.replace(/\/+$/, '') || '/';
}

/**
 * Determines whether a target navigation link matches the active route pathname.
 */
export function isRouteActive(
  currentPathname: string,
  targetHref: string,
  matchMode: RouteMatchMode = 'exact',
): boolean {
  const current = normalizeRoutePath(currentPathname);
  const target = normalizeRoutePath(targetHref);

  if (current === target) {
    return true;
  }

  if (matchMode === 'prefix' && target !== '/') {
    return current.startsWith(`${target}/`);
  }

  return false;
}

function isDynamicPatternSegment(segment: string): boolean {
  return segment.startsWith('[') && segment.endsWith(']') && segment.length > 2;
}

function matchesPattern(pathname: string, pattern: string): boolean {
  const normalizedPath = normalizeRoutePath(pathname);
  const normalizedPattern = normalizeRoutePath(pattern);

  if (normalizedPath === normalizedPattern) {
    return true;
  }

  const pathSegments = normalizedPath === '/' ? [] : normalizedPath.slice(1).split('/');
  const patternSegments = normalizedPattern === '/' ? [] : normalizedPattern.slice(1).split('/');

  if (pathSegments.length !== patternSegments.length) {
    return false;
  }

  return patternSegments.every((patternSegment, index) => {
    const pathSegment = pathSegments[index];
    if (pathSegment === undefined || pathSegment.length === 0) {
      return false;
    }
    return isDynamicPatternSegment(patternSegment) || patternSegment === pathSegment;
  });
}

function findBreadcrumbRule(
  pathname: string,
  rules: ReadonlyArray<BreadcrumbRouteRule>,
): BreadcrumbRouteRule | undefined {
  const normalized = normalizeRoutePath(pathname);
  const exactRule = rules.find((rule) => normalizeRoutePath(rule.pattern) === normalized);
  if (exactRule) {
    return exactRule;
  }
  return rules.find((rule) => matchesPattern(normalized, rule.pattern));
}

function formatFallbackSegmentLabel(segment: string): string {
  return segment
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Resolves a human-readable breadcrumb trail without exposing raw dynamic route IDs by default.
 */
export function resolveBreadcrumbs(
  pathname: string,
  rules: ReadonlyArray<BreadcrumbRouteRule>,
  options: ResolveBreadcrumbsOptions = {},
): ReadonlyArray<BreadcrumbTrailItem> {
  const normalized = normalizeRoutePath(pathname);
  const rootLabel = options.rootLabel ?? 'Home';
  const rootHref = options.rootHref ?? '/';
  const dynamicLabels = options.dynamicLabels;

  if (normalized === '/') {
    return [{ label: rootLabel }];
  }

  const trail: BreadcrumbTrailItem[] = [{ label: rootLabel, href: rootHref }];
  const segments = normalized.slice(1).split('/').filter(Boolean);

  segments.forEach((segment, index) => {
    const prefix = `/${segments.slice(0, index + 1).join('/')}`;
    const isLast = index === segments.length - 1;
    const rule = findBreadcrumbRule(prefix, rules);

    if (rule?.omitFromTrail) {
      return;
    }

    const explicitDynamicLabel = dynamicLabels?.[prefix];
    const resolvedLabel =
      explicitDynamicLabel ??
      rule?.label ??
      (isDynamicPatternSegment(segment) ? 'Details' : formatFallbackSegmentLabel(segment));

    const isRoutable = rule?.routable ?? true;
    trail.push({
      label: resolvedLabel,
      href: !isLast && isRoutable ? prefix : undefined,
    });
  });

  return trail;
}

/**
 * Immutably toggles an expandable navigation group ID.
 */
export function toggleExpandedGroup(
  expandedIds: ReadonlyArray<string>,
  groupId: string,
): ReadonlyArray<string> {
  return expandedIds.includes(groupId)
    ? expandedIds.filter((id) => id !== groupId)
    : [...expandedIds, groupId];
}

/**
 * Ensures an active navigation group ID is included in the expanded list without duplication.
 */
export function includeExpandedGroup(
  expandedIds: ReadonlyArray<string>,
  groupId: string | undefined,
): ReadonlyArray<string> {
  if (!groupId || expandedIds.includes(groupId)) {
    return expandedIds;
  }
  return [...expandedIds, groupId];
}

/**
 * Returns true when a keyboard event key should dismiss an active navigation drawer or dialog.
 */
export function shouldCloseOnEscape(key: string): boolean {
  return key === 'Escape';
}
