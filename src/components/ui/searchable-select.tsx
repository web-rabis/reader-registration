import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Dictionary } from "@/types/api";

interface SearchableSelectItem {
  id: number;
  label: string;
}

interface SearchableSelectProps {
  id?: string;
  items: Dictionary[];
  value: number;
  onValueChange: (id: number) => void;
  placeholder: string;
  // searchable=false (решение пользователя, 2026-12-01): короткие
  // справочники (пол, образование, соцстатус) не нуждаются в поиске -
  // searchPlaceholder/emptyText тогда не используются, поле поиска не
  // рендерится вовсе (CommandList и так показывает весь список без
  // фильтрации). На десктопе используются и для таких полей то же
  // Popover+Command (а не нативный Select) и на мобильном тот же Drawer -
  // единый адаптивный компонент для всех select-полей формы, без
  // дублирования desktop/mobile-специфичных фиксов (16px/
  // shouldScaleBackground/blur, см. handleSelect и мобильную ветку ниже).
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  getLabel?: (item: Dictionary) => string;
}

// Combobox (решение пользователя, 2026-12-01): на десктопе - Popover с
// Command (список, опционально с поиском рядом с полем), на мобильном
// (ширина viewport < 768px, см. useIsMobile) - Drawer (выезжающая снизу
// шторка на весь экран), т.к. узкий Popover на телефоне неудобен -
// обрезается по ширине экрана и список/поле поиска слишком малы для
// тача. Используется для всех select-полей формы: с поиском - для
// длинных справочников (национальность, специальность, институт,
// факультет, учёная степень), где плоский Select было тяжело
// пролистывать руками/глазами; без поиска (searchable=false) - для
// коротких (пол, образование, соцстатус), которым нужен только адаптивный
// мобильный выбор, без усложнения строкой поиска.
export function SearchableSelect({
  id,
  items,
  value,
  onValueChange,
  placeholder,
  searchable = true,
  searchPlaceholder,
  emptyText,
  getLabel = (item) => item.name,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const options: SearchableSelectItem[] = items
    .filter((item) => item.name !== "")
    .map((item) => ({ id: item.id, label: getLabel(item) || item.name }));

  const selected = options.find((option) => option.id === value);

  const handleSelect = (optionId: number) => {
    // Снимаем фокус с поля поиска ДО закрытия (решение бага, 2026-12-01: в
    // мобильном браузере после выбора форма оставалась "увеличена", а
    // прокрутка сбивалась на верх) - пока фокус на input внутри
    // закрывающейся шторки, мобильный браузер ещё не сбросил авто-zoom
    // (виден только пока активен фокусируемый элемент с font-size < 16px -
    // CommandInput ниже уже на 16px, но доп. blur нужен и для обратной
    // совместимости/надёжности, если шторка закрывается до анимации unmount)
    // и после закрытия (унмаунта) не восстанавливает исходный scroll/zoom
    // синхронно. Явный blur перед onOpenChange(false) заставляет браузер
    // закрыть клавиатуру и сбросить zoom сразу, а не одновременно с анимацией
    // закрытия шторки.
    (document.activeElement as HTMLElement | null)?.blur();
    onValueChange(optionId);
    setOpen(false);
  };

  const list = (
    <Command>
      {searchable && (
        <CommandInput placeholder={searchPlaceholder} className="h-12 text-base" />
      )}
      <CommandList>
        {searchable && <CommandEmpty>{emptyText}</CommandEmpty>}
        <CommandGroup>
          {options.map((option) => (
            <CommandItem
              key={option.id}
              value={`${option.label}-${option.id}`}
              onSelect={() => handleSelect(option.id)}
            >
              <Check
                className={cn(
                  "mr-2 h-4 w-4",
                  option.id === value ? "opacity-100" : "opacity-0"
                )}
              />
              {option.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );

  const trigger = (
    <Button
      id={id}
      type="button"
      variant="outline"
      role="combobox"
      aria-expanded={open}
      className="w-full justify-between font-normal"
    >
      <span className={cn("truncate", !selected && "text-muted-foreground")}>
        {selected ? selected.label : placeholder}
      </span>
      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
    </Button>
  );

  if (isMobile) {
    return (
      // shouldScaleBackground=false (баг, пойманный 2026-12-01): по
      // умолчанию Drawer (vaul) применяет CSS-transform: scale(...) ко всей
      // фоновой странице, пока шторка открыта, и возвращает обратно при
      // закрытии - в мобильном браузере это накладывалось на авто-zoom при
      // фокусе на поле поиска (см. handleSelect) и после закрытия форма
      // оставалась визуально "увеличенной"/сбитой по прокрутке. Без
      // масштабирования фона остаётся только затемнение (DrawerOverlay).
      <Drawer open={open} onOpenChange={setOpen} shouldScaleBackground={false}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="text-left">
            <DrawerTitle>{placeholder}</DrawerTitle>
          </DrawerHeader>
          <div className="px-2 pb-4 overflow-hidden">{list}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className="p-0 w-[var(--radix-popper-anchor-width)]"
        align="start"
      >
        {list}
      </PopoverContent>
    </Popover>
  );
}
