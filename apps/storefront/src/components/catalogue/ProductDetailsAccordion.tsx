'use client';

import { Stack, Text } from '@commercex/ui';
import { useId, useState } from 'react';
import type { DemoProductAttribute, DemoProductType } from '../../data/catalogue';
import { toggleAccordionSection } from '../../lib/catalogue';
import styles from './Catalogue.module.css';

export interface ProductDetailsAccordionProps {
  readonly description: string;
  readonly categoryName: string;
  readonly productType: DemoProductType;
  readonly skuReference?: string;
  readonly materialsAndCare?: ReadonlyArray<string>;
  readonly attributes: ReadonlyArray<DemoProductAttribute>;
}

export function ProductDetailsAccordion({
  description,
  categoryName,
  productType,
  skuReference,
  materialsAndCare,
  attributes,
}: ProductDetailsAccordionProps) {
  const baseId = useId();
  const [openIds, setOpenIds] = useState<ReadonlyArray<string>>(['details']);

  const sections = [
    {
      id: 'details',
      title: 'Product details',
      content: (
        <Stack gap="sm">
          <Text variant="body">{description}</Text>
          <Text variant="muted">
            Department: {categoryName} · Type: {productType}
          </Text>
        </Stack>
      ),
    },
    {
      id: 'materials-care',
      title: 'Materials and care',
      content:
        materialsAndCare && materialsAndCare.length > 0 ? (
          <ul className={styles.careList}>
            {materialsAndCare.map((line) => (
              <li key={line}>
                <Text variant="sm">{line}</Text>
              </li>
            ))}
          </ul>
        ) : (
          <Text variant="muted">
            Detailed care guidelines are not specified on this illustrative demo record.
          </Text>
        ),
    },
    {
      id: 'specifications',
      title: 'Specifications',
      content: (
        <dl className={styles.attributeList}>
          {skuReference ? (
            <div className={styles.attributeRow}>
              <dt className={styles.attributeTerm}>Demo Reference</dt>
              <dd className={styles.attributeDetail}>{skuReference}</dd>
            </div>
          ) : null}
          <div className={styles.attributeRow}>
            <dt className={styles.attributeTerm}>Product Type</dt>
            <dd className={styles.attributeDetail}>{productType}</dd>
          </div>
          {attributes.length > 0 ? (
            attributes.map((attribute) => (
              <div key={attribute.label} className={styles.attributeRow}>
                <dt className={styles.attributeTerm}>{attribute.label}</dt>
                <dd className={styles.attributeDetail}>{attribute.value}</dd>
              </div>
            ))
          ) : (
            <div className={styles.attributeRow}>
              <dt className={styles.attributeTerm}>Additional Specs</dt>
              <dd className={styles.attributeDetail}>None specified</dd>
            </div>
          )}
        </dl>
      ),
    },
  ] as const;

  return (
    <div className={styles.accordionRoot} aria-label="Product information sections">
      {sections.map((section) => {
        const isOpen = openIds.includes(section.id);
        const buttonId = `${baseId}-btn-${section.id}`;
        const panelId = `${baseId}-panel-${section.id}`;

        return (
          <div key={section.id} className={styles.accordionItem}>
            <h3 className={styles.accordionHeading}>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                className={styles.accordionTrigger}
                onClick={() => setOpenIds((current) => toggleAccordionSection(current, section.id))}
              >
                <span>{section.title}</span>
                <span aria-hidden="true" className={styles.accordionIcon}>
                  {isOpen ? '−' : '+'}
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className={styles.accordionPanel}
            >
              {section.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
