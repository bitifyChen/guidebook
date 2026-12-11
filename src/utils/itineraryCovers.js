export function getItineraryDayHero(items) {
  return (
    items.find((item) => item.cover && item.category === '景點') ||
    items.find((item) => item.cover && item.category === '美食') ||
    items.find((item) => item.cover) ||
    null
  );
}

export function getItineraryOverviewHero(items, current, next) {
  if (current?.cover) return current;
  if (next?.cover) return next;
  return (
    items.find((item) => item.cover && item.category === '景點') ||
    items.find((item) => item.cover) ||
    null
  );
}

export function getTripCoverUrls(items, dayItems, featuredCover) {
  const covers = [
    featuredCover,
    getItineraryDayHero(dayItems)?.cover,
    ...dayItems.map((item) => item.cover),
    ...items.map((item) => item.cover),
  ];

  return [
    ...new Set(covers.filter((url) => typeof url === 'string' && url.trim())),
  ];
}
