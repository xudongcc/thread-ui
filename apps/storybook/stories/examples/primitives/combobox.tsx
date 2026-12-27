import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/thread-ui/combobox";

export function ComboboxExample() {
  return (
    <Combobox items={["Lisbon", "London", "Paris"]}>
      <ComboboxInput aria-label="City" placeholder="Choose a city" />
      <ComboboxContent>
        <ComboboxEmpty>No matching city</ComboboxEmpty>
        <ComboboxList aria-label="Cities">
          {(city: string) => (
            <ComboboxItem key={city} value={city}>
              {city}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
