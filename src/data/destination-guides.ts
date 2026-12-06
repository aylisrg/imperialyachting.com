/**
 * Longer copy for destination pages (IY-3000), written by the copywriter (IY-3001).
 * Shown after Highlights, before Location. Prices and terms here repeat the ones on
 * the fleet pages: when those change, this text has to change too.
 */

export interface GuideSection {
  title: string;
  paragraphs: string[];
}

export interface DestinationLines {
  about: string;
  book: string;
}

/**
 * Two lines per destination page (IY-3031, texts from IY-3030): the subtitle under
 * "About This Destination" and the sentence in "Book This Experience".
 * world-islands: swimming/landing sentence is deliberately not included.
 */
export const destinationLines: Record<string, DestinationLines> = {
  "ain-dubai": {
    about:
      "The wheel is 250 meters tall, and the run from Dubai Harbour takes 5 to 10 minutes.",
    book: "Send us your date and the number of guests, and say whether you want the wheel by daylight or after dark.",
  },
  "dubai-marina": {
    about: "From Dubai Harbour it is 10 to 20 minutes to the marina canal.",
    book: "Send us your date and the number of guests, and say whether you want a short run or dinner ashore.",
  },
  "palm-jumeirah": {
    about: "Allow 15 to 30 minutes from Dubai Harbour to reach the Palm.",
    book: "Send us your date and the number of guests, and say how many hours you want on the water.",
  },
  "world-islands": {
    about: "Plan on 45 to 60 minutes each way from Dubai Harbour.",
    book: "Send us your date and the number of guests, and tell us what you want to do at the islands.",
  },
};

export const destinationGuides: Record<string, GuideSection[]> = {
  "ain-dubai": [
    {
      title: "The closest big sight to our berth",
      paragraphs: [
        "Dubai Harbour sits between Palm Jumeirah and Bluewaters, and we list the run to the wheel at 5 to 10 minutes. That changes how you use it. Half your charter does not disappear on the way there, so there is room for more of the coast.",
        "The 30 to 60 minutes shown above is time for this one sight. Our minimum booking is longer: 2 hours on weekdays, 4 on weekends and public holidays. Treat the wheel as one leg. With two hours, pair it with the Marina skyline next door or a pass along the Palm. With four, the captain can take in the Palm, Atlantis and Burj Al Arab and bring you home past Bluewaters.",
      ],
    },
    {
      title: "Shooting the wheel",
      paragraphs: [
        "Pick your light first. By day you get the structure itself, spokes and cabins against open sky. After dark the illumination takes over. If you want both in one outing, board before sunset, which falls roughly between 17:30 and 19:00 depending on the season, and stay out while the sky goes from orange to black.",
        "A phone does fine for group shots. For something better, a photographer or videographer on board typically costs AED 800 to 2,000 for one to two hours through our Cinematographic Bureau. Drones are a separate matter. They fall under UAE aviation rules and need our approval in advance, so raise it when you enquire rather than at the gangway.",
      ],
    },
    {
      title: "A boat for looking up",
      paragraphs: [
        "Our Maybach, a 46 ft Silver Arrows Marine SAM 46 built in 2016, suits this route for one plain reason: it has a panoramic glass roof, handy when the thing you came to see is 250 metres tall. Inside there is a lounge in quilted leather. Outside, a red hull and teak decks. She takes up to 12 guests and is listed from AED 1,500 an hour with a captain. Two weekday hours start at AED 3,000. Send us your date and headcount on WhatsApp and tell us if daylight or the night lights matter more.",
      ],
    },
  ],
  "dubai-marina": [
    {
      title: "Why we start outside the Marina",
      paragraphs: [
        "We start these trips from Dubai Harbour, a short run away: 10 to 20 minutes by water. At the yacht club there is a visitor car park beside the marina walkway, usually 2 to 4 minutes on foot to most berths. That means a short walk from car to deck.",
        "The approach is worth watching. From open water the towers read as one solid wall. Then you come in along JBR and the canal narrows the view until there is glass on both sides and you are craning your neck at balconies. Cayan Tower is the easy one to pick out, because the whole building twists as it rises.",
      ],
    },
    {
      title: "Dinner ashore, boat outside",
      paragraphs: [
        "You can eat without ending the cruise. Dubai Marina Yacht Club, with more than 550 berths and a choice of restaurants, takes part in the city's Dock & Dine programme, which offers visiting yachts free mooring for up to one hour. An hour is tight for a long dinner. It works for a quick table or dessert. Confirm the slot with the marina or the restaurant beforehand; the booking window is 5 to 60 minutes ahead of arrival.",
        "Prefer to stay on deck? Soft drinks, water and ice come with the charter. Light mezze can be arranged at roughly AED 80 to 120 a head. Alcohol is not included.",
      ],
    },
    {
      title: "Evening on a Van Dutch",
      paragraphs: [
        "For a group that wants music with its skyline, look at the Van Dutch 40. Built in 2010 and refitted in 2024, it carries up to 10 guests and has a 3 kW sound system with AirPlay, so whoever holds the best playlist takes over from their own phone. There is a big sun pad aft, and below it an air-conditioned cabin with a shower and electric toilet for the hot months. The regular season rate, October to May, starts at AED 1,000 an hour. Weekdays need at least two hours; weekends and public holidays need four.",
        "Time it by the windows. A late afternoon departure gives you sun on the facades on the way in and lit towers on the way back. Our listed operating hours run to 10 pm, with departures outside them on request. For weekend evenings in the October to April peak, write a week or two ahead.",
      ],
    },
  ],
  "palm-jumeirah": [
    {
      title: "Reading the Palm from the water",
      paragraphs: [
        "From the shore you rarely understand the shape. From a deck you start to. The Palm has a trunk running out from the mainland, fronds branching off it lined with villas, and a curved outer crescent that works as a breakwater around the lot. Atlantis The Royal and the older Atlantis The Palm both stand on that crescent, facing the open Gulf.",
        "We give 15 to 30 minutes from Dubai Harbour. The spread matters, because the near side of the Palm and the far face of the crescent are different trips. Tell the captain which picture you came for.",
      ],
    },
    {
      title: "How many hours to book",
      paragraphs: [
        "Two hours is enough for a proposal or a short celebration: some Marina skyline, a run along the Palm and a little time to stop. Reaching Atlantis as well makes it feel rushed. Three hours is the comfortable version, with the Atlantis waterfront included and room to drop anchor. Four lets you carry on to Burj Al Arab and loop home past Bluewaters.",
        "Four is also where the arithmetic gets friendly. The Van Dutch 40, Moneta and Maybach carry a 4+1 offer: book four hours on a qualifying weekday and the fifth is free. On the Van Dutch at its regular season starting rate of AED 1,000, that is five hours for AED 4,000. Weekends and public holidays have a four hour minimum anyway; on other days it is two.",
      ],
    },
    {
      title: "Stops along the way",
      paragraphs: [
        "A swim stop is something to ask for when you book, so the captain can plan where and when around conditions on the day. Our sample plan for a birthday charter puts the anchor break near Palm West Beach or Bluewaters, about an hour into a four hour trip, with food after the swim and cake while the boat is still.",
        "If you would rather eat on land, several Palm berths are in the Dock & Dine programme, among them Palm Jumeirah Marina with 536 berths, Azure on the west side and Vista Mare on the east. Mooring there is free for up to an hour. Call ahead to confirm space.",
      ],
    },
  ],
  "world-islands": [
    {
      title: "Do the maths on time first",
      paragraphs: [
        "This is the long one. We list 45 to 60 minutes each way from Dubai Harbour, so as much as two hours of your booking can go on the passage alone. A three hour charter then leaves about an hour out there, sometimes a bit more. Five hours is far kinder. If the islands are the whole point of the day, book long and let lunch happen at a slow pace.",
        "The islands lie offshore with no road to them, and they are laid out so that from the air they form a map of the world. Do not expect to read that map from a deck. Continents are a view for aircraft. From a boat you get one island at a time, water between them and the city a long way back.",
      ],
    },
    {
      title: "Which boat for the crossing",
      paragraphs: [
        "Our first suggestion is Moneta, a 60 ft Monte Carlo 6 from 2021. It has a flybridge, three cabins, four showers, a BBQ grill and a Seakeeper stabiliser that takes the edge off light wind and small swell. It is listed for up to 15 guests, from AED 2,000 an hour or AED 18,000 a day. The Van Dutch 40 is the sportier choice for up to 10, with a day rate of AED 13,000 in the October to May season.",
      ],
    },
    {
      title: "Settle these before you pay",
      paragraphs: [
        "Swimming, snorkelling and any step ashore depend on the spot and the day, so say what you want to do and get it confirmed in writing. This route is longer than the usual coastal loop, so ask us to show its fuel in the quote. A full BBQ or seafood spread runs about AED 150 to 250 per person and should be ordered at least 3 to 5 days ahead.",
        "A non-refundable 50% deposit secures the date, and the balance is due no later than 48 hours before departure. Cancel more than 7 days ahead and anything paid beyond the deposit comes back as a credit note valid for 12 months. Inside 7 days the full charter fee applies. If we have to cancel because of weather, you choose a new date or a complete refund.",
      ],
    },
  ],
};
