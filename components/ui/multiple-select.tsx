"use client";

import {
  HTMLAttributes,
  PropsWithChildren,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

export type TTag = {
  key: string;
  name: string;
};

type MultipleSelectProps = {
  tags: TTag[];
  customTag?: (item: TTag) => ReactNode | string;
  onChange?: (value: TTag[]) => void;
  defaultValue?: TTag[];
};

export const MultipleSelect = ({
  tags,
  customTag,
  onChange,
  defaultValue,
}: MultipleSelectProps) => {
  const [selected, setSelected] = useState<TTag[]>(defaultValue ?? []);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollBy({
        left: containerRef.current.scrollWidth,
        behavior: "smooth",
      });
    }
    onChange?.(selected);
  }, [selected, onChange]);

  const onSelect = (item: TTag) => {
    setSelected((prev) => [...prev, item]);
  };

  const onDeselect = (item: TTag) => {
    setSelected((prev) => prev.filter((i) => i.key !== item.key));
  };

  return (
    <AnimatePresence mode="popLayout">
      <div className="flex w-full flex-col gap-2">
        <strong className="text-sm text-foreground">Select Category</strong>

        <motion.div
          layout
          ref={containerRef}
          className="no-scrollbar flex h-12 w-full items-center overflow-x-auto rounded-md border border-border bg-muted p-2"
        >
          <motion.div layout className="flex items-center gap-2">
            {selected.map((item) => (
              <Tag
                key={item.key}
                name={item.key}
                className="bg-background shadow-sm"
              >
                <div className="flex items-center gap-1">
                  <motion.span layout className="whitespace-nowrap">
                    {item.name}
                  </motion.span>
                  <button
                    type="button"
                    onClick={() => onDeselect(item)}
                    className="rounded-sm p-0.5 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <X size={14} />
                  </button>
                </div>
              </Tag>
            ))}
          </motion.div>
        </motion.div>

        {tags.length > selected.length && (
          <div className="flex w-full flex-wrap gap-2 rounded-md border border-border bg-background p-2">
            {tags
              .filter((item) => !selected.some((i) => i.key === item.key))
              .map((item) => (
                <Tag
                  key={item.key}
                  name={item.key}
                  onClick={() => onSelect(item)}
                >
                  {customTag ? (
                    customTag(item)
                  ) : (
                    <motion.span layout className="whitespace-nowrap">
                      {item.name}
                    </motion.span>
                  )}
                </Tag>
              ))}
          </div>
        )}
      </div>
    </AnimatePresence>
  );
};

type TagProps = PropsWithChildren &
  Pick<HTMLAttributes<HTMLDivElement>, "onClick"> & {
    name?: string;
    className?: string;
  };

export const Tag = ({ children, className, name, onClick }: TagProps) => {
  return (
    <motion.div
      layout
      layoutId={name}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-md bg-muted px-2 py-1 text-sm text-foreground transition-colors hover:bg-accent",
        className
      )}
    >
      {children}
    </motion.div>
  );
};