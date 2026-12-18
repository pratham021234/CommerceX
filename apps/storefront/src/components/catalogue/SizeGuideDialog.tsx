'use client';

import {
  Alert,
  Button,
  Dialog,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
} from '@commercex/ui';
import { useState } from 'react';
import { DEMO_APPAREL_SIZE_GUIDE } from '../../data/catalogue';

export interface SizeGuideDialogProps {
  readonly productName: string;
  readonly sizes: ReadonlyArray<string>;
}

export function SizeGuideDialog({ productName, sizes }: SizeGuideDialogProps) {
  const [open, setOpen] = useState(false);

  if (sizes.length === 0) {
    return null;
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Open illustrative size guide for ${productName}`}
        onClick={() => setOpen(true)}
      >
        Size guide
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="Illustrative Apparel Size Guide"
        description={`Reference dimensions for ${productName} in inches and centimeters.`}
        footer={
          <Button type="button" variant="primary" size="sm" onClick={() => setOpen(false)}>
            Close Size Guide
          </Button>
        }
      >
        <Stack gap="md">
          <Alert tone="info" title="Illustrative Reference Measurements">
            Values below are sample reference dimensions in inches (in) and centimeters (cm) to
            demonstrate size-guide presentation. They are not manufacturer-certified garment specs.
          </Alert>

          <Table caption="Illustrative Garment Reference Measurements (in / cm)">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Size</TableHeaderCell>
                <TableHeaderCell>Chest (in / cm)</TableHeaderCell>
                <TableHeaderCell>Shoulder (in / cm)</TableHeaderCell>
                <TableHeaderCell>Sleeve (in / cm)</TableHeaderCell>
                <TableHeaderCell>Garment Length (in / cm)</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {DEMO_APPAREL_SIZE_GUIDE.map((row) => (
                <TableRow key={row.size}>
                  <TableCell>{row.size}</TableCell>
                  <TableCell>{row.chest}</TableCell>
                  <TableCell>{row.shoulder}</TableCell>
                  <TableCell>{row.sleeve}</TableCell>
                  <TableCell>{row.length}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Text variant="muted">
            Available demo size labels on this record: {sizes.join(', ')}.
          </Text>
        </Stack>
      </Dialog>
    </>
  );
}
