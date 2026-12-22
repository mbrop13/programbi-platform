"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import s from "./vivo/Bloques.module.css";

export interface FaqItemDatos {
  pregunta: string;
  respuesta: string;
}

export interface FaqDatosProps {
  faqs: readonly FaqItemDatos[];
  titulo?: string;
  id?: string;
  className?: string;
}

export function FaqDatos({
  faqs,
  titulo = "Preguntas frecuentes",
  id = "faq-datos-titulo",
  className,
}: FaqDatosProps) {
  if (faqs.length === 0) return null;

  return (
    <Card
      data-slot="bloque"
      aria-labelledby={id}
      className={cn("ring-0", s.faq, className)}
    >
      <CardHeader>
        <CardTitle id={id} className={s.tituloFaq}>
          {titulo}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion>
          {faqs.map((item, idx) => (
            <AccordionItem key={item.pregunta} value={`faq-${idx}`}>
              <AccordionTrigger className={s.pregunta}>
                {item.pregunta}
              </AccordionTrigger>
              <AccordionContent className={s.respuesta}>
                {item.respuesta}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
