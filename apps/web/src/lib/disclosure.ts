// The rows of a list whose open folders show their contents beneath them,
// each row with how deep it sits.
export function disclose<Item>(
  items: Item[],
  openChildren: (item: Item) => Item[] | undefined,
  depth = 0
): { item: Item; depth: number }[] {
  return items.flatMap((item) => {
    const children = openChildren(item);
    return [
      { item, depth },
      ...(children ? disclose(children, openChildren, depth + 1) : []),
    ];
  });
}
