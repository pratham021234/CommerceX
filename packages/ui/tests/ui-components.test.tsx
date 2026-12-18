import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Alert,
  Badge,
  Breadcrumbs,
  Button,
  Checkbox,
  Container,
  Dialog,
  Divider,
  EmptyState,
  Heading,
  IconButton,
  Inline,
  Input,
  Label,
  PageTitleBar,
  Pagination,
  Radio,
  Select,
  Skeleton,
  Spinner,
  Stack,
  StatusIndicator,
  Surface,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tabs,
  Text,
  Textarea,
  Tooltip,
  buildPaginationPages,
  getNextFocusTrapIndex,
  getNextTabIndex,
  includeExpandedGroup,
  isRouteActive,
  resolveBreadcrumbs,
  shouldCloseOnEscape,
  toggleExpandedGroup,
} from '../src/index.js';

void describe('@commercex/ui component rendering and accessibility contracts', () => {
  void it('renders layout, typography, and feedback primitives with semantic HTML', () => {
    const html = renderToStaticMarkup(
      <Container size="lg">
        <Stack gap="md">
          <Surface variant="elevated" padding="md">
            <Inline justify="between">
              <Heading level={1} size="display">
                CommerceX Heading
              </Heading>
              <Badge tone="success" size="sm">
                Active
              </Badge>
            </Inline>
            <Divider />
            <Text variant="muted">Secondary description</Text>
            <Label htmlFor="sample-id" required>
              Field Label
            </Label>
            <StatusIndicator tone="warning" label="Pending Verification" />
            <Alert tone="danger" title="Error Title">
              Alert details
            </Alert>
            <Spinner size="sm" label="Loading data" />
            <Skeleton variant="text" />
            <EmptyState title="No items" description="Nothing to show yet" />
          </Surface>
        </Stack>
      </Container>,
    );

    assert.match(html, /<h1[^>]*>CommerceX Heading<\/h1>/);
    assert.match(html, /<hr[^>]*aria-hidden="true"/);
    assert.match(html, /for="sample-id"/);
    assert.match(html, /Pending Verification/);
    assert.match(html, /role="alert"/);
    assert.match(html, /role="status"/);
    assert.match(html, /No items/);
  });

  void it('renders button variants, disabled state, loading aria-busy, and IconButton accessible name', () => {
    const html = renderToStaticMarkup(
      <>
        <Button variant="primary" size="lg" disabled>
          Submit Order
        </Button>
        <Button variant="danger" loading>
          Deleting
        </Button>
        <IconButton aria-label="Close panel" variant="outline">
          ×
        </IconButton>
      </>,
    );

    assert.match(html, /<button[^>]*disabled=""[^>]*><span>Submit Order<\/span><\/button>/);
    assert.match(html, /aria-busy="true"/);
    assert.match(html, /aria-label="Close panel"/);
  });

  void it('associates form labels, hints, and error alerts with inputs, textarea, select, checkbox, radio, and switch', () => {
    const html = renderToStaticMarkup(
      <>
        <Input
          id="sku-input"
          label="SKU Code"
          hint="Uppercase alphanumeric"
          error="SKU is required"
          required
        />
        <Textarea id="notes-input" label="Notes" hint="Optional notes" />
        <Select
          id="status-select"
          label="Status"
          options={[
            { value: 'active', label: 'Active' },
            { value: 'draft', label: 'Draft' },
          ]}
        />
        <Checkbox id="agree-box" label="Accept terms" />
        <Radio id="ship-std" name="shipping" value="standard" label="Standard" />
        <Switch id="feature-toggle" label="Enable feature" checked onCheckedChange={() => {}} />
      </>,
    );

    assert.match(html, /for="sku-input"/);
    assert.match(html, /id="sku-input"[^>]*aria-invalid="true"/);
    assert.match(html, /aria-describedby="sku-input-hint sku-input-error"/);
    assert.match(html, /for="notes-input"/);
    assert.match(html, /for="status-select"/);
    assert.match(html, /for="agree-box"/);
    assert.match(html, /for="ship-std"/);
    assert.match(html, /role="switch"[^>]*aria-checked="true"/);
  });

  void it('renders Dialog only when open with modal ARIA attributes and supports focus-trap index cycling', () => {
    const closedHtml = renderToStaticMarkup(
      <Dialog open={false} onClose={() => {}} title="Hidden Dialog">
        Body
      </Dialog>,
    );
    assert.equal(closedHtml, '');

    const openHtml = renderToStaticMarkup(
      <Dialog
        open
        onClose={() => {}}
        title="Confirm Action"
        description="Review details before proceeding."
        footer={<Button variant="primary">Confirm</Button>}
      >
        Dialog content
      </Dialog>,
    );

    assert.match(openHtml, /role="dialog"/);
    assert.match(openHtml, /aria-modal="true"/);
    assert.match(openHtml, /Confirm Action/);
    assert.match(openHtml, /aria-label="Close dialog"/);

    // Focus-trap cycling tests (Tab & Shift+Tab)
    assert.equal(getNextFocusTrapIndex(0, 3, false), 1);
    assert.equal(getNextFocusTrapIndex(2, 3, false), 0);
    assert.equal(getNextFocusTrapIndex(0, 3, true), 2);
    assert.equal(getNextFocusTrapIndex(2, 3, true), 1);
  });

  void it('renders Breadcrumbs, Tabs with ARIA roles, Tooltip wrapper, Table, and Pagination', () => {
    const html = renderToStaticMarkup(
      <>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Overview' }]} />
        <Tabs
          ariaLabel="Example sections"
          items={[
            { id: 'one', label: 'First', content: <div>Panel One</div> },
            { id: 'two', label: 'Second', content: <div>Panel Two</div>, disabled: true },
            { id: 'three', label: 'Third', content: <div>Panel Three</div> },
          ]}
        />
        <Tooltip content="Helpful note">
          <Button variant="ghost">Hover Info</Button>
        </Tooltip>
        <Table caption="Sample Table">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell align="end">Count</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>Foundation</TableCell>
              <TableCell align="end">1</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <Pagination currentPage={3} totalPages={10} onPageChange={() => {}} />
      </>,
    );

    assert.match(html, /aria-label="Breadcrumb"/);
    assert.match(html, /aria-current="page"[^>]*>Overview<\/span>/);
    assert.match(html, /role="tablist"/);
    assert.match(html, /role="tab"[^>]*aria-selected="true"/);
    assert.match(html, /role="tabpanel"/);
    assert.match(html, /<caption[^>]*>Sample Table<\/caption>/);
    assert.match(html, /scope="col"/);
    assert.match(html, /aria-current="page"[^>]*aria-label="Page 3"/);

    // Keyboard tab navigation helper skips disabled tabs
    const tabItems = [{ disabled: false }, { disabled: true }, { disabled: false }];
    assert.equal(getNextTabIndex(tabItems, 0, 'ArrowRight'), 2);
    assert.equal(getNextTabIndex(tabItems, 2, 'ArrowLeft'), 0);
    assert.equal(getNextTabIndex(tabItems, 0, 'End'), 2);
    assert.equal(getNextTabIndex(tabItems, 2, 'Home'), 0);

    // Pagination page window calculation
    assert.deepEqual(buildPaginationPages(1, 5), [1, 2, 3, 4, 5]);
    assert.deepEqual(buildPaginationPages(5, 10), [1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);
  });

  void it('defines design tokens, distinct themes, reduced-motion, and responsive CSS rules', () => {
    const srcRoot = path.resolve(process.cwd(), 'src');
    const tokensCss = fs.readFileSync(path.join(srcRoot, 'tokens', 'tokens.css'), 'utf8');
    const storefrontCss = fs.readFileSync(path.join(srcRoot, 'tokens', 'storefront.css'), 'utf8');
    const operationsCss = fs.readFileSync(path.join(srcRoot, 'tokens', 'operations.css'), 'utf8');
    const layoutModuleCss = fs.readFileSync(
      path.join(srcRoot, 'components', 'layout', 'Layout.module.css'),
      'utf8',
    );

    assert.match(tokensCss, /prefers-reduced-motion:\s*reduce/);
    assert.match(storefrontCss, /\[data-theme='storefront'\]/);
    assert.match(operationsCss, /\[data-theme='operations'\]/);
    assert.notEqual(storefrontCss, operationsCss);
    assert.match(layoutModuleCss, /@media\s*\(max-width:\s*640px\)/);
  });

  void it('renders PageTitleBar and resolves routes, breadcrumbs, and group states without exposing raw IDs', () => {
    const html = renderToStaticMarkup(
      <PageTitleBar
        title="Product Catalogue"
        description="Managed inventory structure"
        breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Products' }]}
        actions={<Button variant="primary">Filter</Button>}
      />,
    );

    assert.match(html, /aria-label="Breadcrumb"/);
    assert.match(html, /<h1[^>]*>Product Catalogue<\/h1>/);
    assert.match(html, /aria-current="page"[^>]*>Products<\/span>/);

    assert.equal(
      isRouteActive('/catalogue/products/prod-42', '/catalogue/products', 'prefix'),
      true,
    );
    assert.equal(isRouteActive('/catalogue/products/prod-42', '/catalogue', 'exact'), false);
    assert.equal(isRouteActive('/shop/?sort=asc', '/shop', 'exact'), true);

    const rules = [
      { pattern: '/catalogue', label: 'Catalogue' },
      { pattern: '/catalogue/products', label: 'Products' },
      { pattern: '/catalogue/products/[productId]', label: 'Product Details' },
      { pattern: '/administration', label: 'Administration', routable: false },
      { pattern: '/administration/users', label: 'Users' },
    ];

    const dynamicTrail = resolveBreadcrumbs('/catalogue/products/raw-id-999', rules, {
      rootLabel: 'Workspace',
      rootHref: '/',
    });
    assert.deepEqual(dynamicTrail, [
      { label: 'Workspace', href: '/' },
      { label: 'Catalogue', href: '/catalogue' },
      { label: 'Products', href: '/catalogue/products' },
      { label: 'Product Details', href: undefined },
    ]);

    const overriddenTrail = resolveBreadcrumbs('/catalogue/products/raw-id-999', rules, {
      rootLabel: 'Workspace',
      rootHref: '/',
      dynamicLabels: { '/catalogue/products/raw-id-999': 'Merino Overshirt' },
    });
    assert.equal(overriddenTrail[3]?.label, 'Merino Overshirt');

    const nonRoutableParentTrail = resolveBreadcrumbs('/administration/users', rules, {
      rootLabel: 'Workspace',
      rootHref: '/',
    });
    assert.deepEqual(nonRoutableParentTrail, [
      { label: 'Workspace', href: '/' },
      { label: 'Administration', href: undefined },
      { label: 'Users', href: undefined },
    ]);

    assert.deepEqual(toggleExpandedGroup(['workspace'], 'catalogue'), ['workspace', 'catalogue']);
    assert.deepEqual(toggleExpandedGroup(['workspace', 'catalogue'], 'catalogue'), ['workspace']);
    assert.deepEqual(includeExpandedGroup(['workspace'], 'workspace'), ['workspace']);
    assert.equal(shouldCloseOnEscape('Escape'), true);
    assert.equal(shouldCloseOnEscape('Enter'), false);
  });
});
