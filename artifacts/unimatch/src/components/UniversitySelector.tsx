import { useState } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { findUniversity, universities } from "@/data/universities";
import SchoolLogo from "@/components/SchoolLogo";

interface UniversitySelectorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

// Exact and leading matches first, so "Penn State" finds the main campus before its branches.
function rankMatch(value: string, search: string): number {
  const q = search.trim().toLowerCase();
  if (!q) return 1;
  const text = value.toLowerCase();
  const [name, short, id] = text.split("|");
  if (short === q || name === q || id === q) return 1;
  if (name.startsWith(q) || short.startsWith(q)) return 0.8;
  if (text.includes(q)) return 0.6;
  return q.split(/\s+/).every((word) => text.includes(word)) ? 0.4 : 0;
}

export default function UniversitySelector({ value, onChange, placeholder = "Select university..." }: UniversitySelectorProps) {
  const [open, setOpen] = useState(false);

  const selectedUni = findUniversity(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-12 w-full min-w-0 justify-between rounded-xl px-3 sm:px-4 bg-card border-border hover:bg-muted hover:text-foreground"
        >
          {selectedUni ? (
            <div className="flex min-w-0 items-center gap-2">
              <SchoolLogo id={selectedUni.id} name={selectedUni.name} color={selectedUni.color} size={28} rounded="md" />
              <span className="truncate font-semibold">{selectedUni.shortName}</span>
            </div>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-1 hidden h-4 w-4 shrink-0 opacity-50 sm:block" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0 bg-card/95 backdrop-blur-xl border-border">
        <Command className="bg-transparent" filter={rankMatch}>
          <CommandInput placeholder="Search university..." className="border-none focus:ring-0" />
          <CommandList>
            <CommandEmpty>No university found.</CommandEmpty>
            <CommandGroup>
              {universities.map((uni) => (
                <CommandItem
                  key={uni.id}
                  value={`${uni.name}|${uni.shortName}|${uni.id}|${uni.location}`}
                  onSelect={() => {
                    onChange(uni.id);
                    setOpen(false);
                  }}
                  className="cursor-pointer aria-selected:bg-muted/50"
                >
                  <div 
                    className="w-2 h-2 rounded-full mr-2" 
                    style={{ backgroundColor: uni.color }}
                  />
                  {uni.name}
                  <Check
                    className={cn(
                      "ml-auto h-4 w-4 text-primary",
                      selectedUni?.id === uni.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
