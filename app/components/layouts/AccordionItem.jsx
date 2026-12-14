import * as React from 'react';
import { AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';

const AccordionItemComponent = ({ value, trigger, children }) => {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger>{trigger}</AccordionTrigger>
      <AccordionContent>{children}</AccordionContent>
    </AccordionItem>
  );
};

export default AccordionItemComponent;