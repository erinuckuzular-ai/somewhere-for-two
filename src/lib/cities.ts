/** The separate Belgian city lists. Each has its own page, tabs and count, and never changes the main list. */
export type City = 'ghent' | 'brussels' | 'antwerp'

/** Listed hours for 31 December, 1 January and 2 January. */
type Hours = [string, string, string]
export interface Treat { name: string; where: string; note: string; hours: Hours }

export interface CityInfo {
  name: string
  title: string
  at: [number, number]
  /** How far, in km, still counts as near. */
  reach: number
  intro: string
  show: { text: string; url: string }
  treats?: { beer: Treat[]; waffles: Treat[]; chocolate: Treat[]; tip: string }
}

export const CITIES: City[] = ['ghent', 'brussels', 'antwerp']
export const TREATS_CHECKED = '29 December 2026'

export const city: Record<City, CityInfo> = {
  ghent: {
    name: 'Ghent', title: 'Near Ghent', at: [51.0543, 3.7174], reach: 40,
    intro: 'A separate list, so your main one is unchanged.',
    show: { text: 'Free fireworks over the water at Portus Ganda, midnight', url: 'https://visit.gent.be/nl/agenda/vuurwerk-een-sprankelend-feest' },
  },
  brussels: {
    name: 'Brussels', title: 'In and near Brussels', at: [50.8467, 4.3525], reach: 30,
    intro: 'Register the car free at lez.brussels before driving into the city.',
    show: { text: 'Free fireworks at the Atomium, midnight', url: 'https://bruxellessecrete.com/en/free-event-atomium-new-years-eve-brussels/' },
    treats: {
      beer: [
        { name: 'Poechenellekelder', where: 'Rue du Chêne 5', note: 'Puppet-filled beer cellar opposite Manneken Pis.', hours: ['11:00 to 01:00', '11:00 to 02:00', '11:00 to 02:00'] },
        { name: 'Le Cirio', where: 'Rue de la Bourse 18', note: 'Old brass-and-mirrors brasserie by the old stock exchange.', hours: ['10:00 to 00:00', '10:00 to 00:00', '10:00 to 00:00'] },
        { name: 'Moeder Lambic Fontainas', where: 'Place Fontainas 8', note: 'The one for lambic and small breweries.', hours: ['Closed', 'Closed', '12:00 to 01:00'] },
        { name: 'À la Mort Subite', where: 'Rue Montagne aux Herbes Potagères 7', note: 'Famous old cafe with its own sour beers. Its site says it is shut over New Year.', hours: ['Closed', 'Closed', 'Check first'] },
      ],
      waffles: [
        { name: 'Maison Dandoy', where: 'Rue Charles Buls 14', note: 'Brussels and Liège waffles, steps from the Grand-Place.', hours: ['10:00 to 21:15', '10:00 to 18:00', '09:00 to 21:15'] },
        { name: 'Maison Dandoy, Galerie du Roi', where: 'Galerie du Roi 2', note: 'The same, under the glass-roofed arcade.', hours: ['10:00 to 20:30', '10:00 to 18:00', '09:00 to 20:30'] },
      ],
      chocolate: [
        { name: 'Pierre Marcolini', where: 'Place du Grand Sablon 39', note: 'The flagship, on the chocolate square.', hours: ['09:00 to 17:00', 'Closed', '10:00 to 19:00'] },
      ],
      tip: 'Buy chocolates on the 31st before 17:00, for midnight. New Year’s Day is for waffles and beer.',
    },
  },
  antwerp: {
    name: 'Antwerp', title: 'In and near Antwerp', at: [51.2211, 4.3997], reach: 30,
    intro: 'Most of these are in Mechelen and Lier: central Antwerp was nearly full or over budget. Register the car free before driving into the city.',
    show: { text: 'Free fireworks over the Scheldt, midnight', url: 'https://www.brusselstimes.com/1897364/city-of-antwerp-will-launch-fireworks-over-river-scheldt' },
    treats: {
      beer: [
        { name: 'Billie’s Bier Kafétaria', where: 'Kammenstraat 12', note: 'Small, warm and serious about beer.', hours: ['16:00 to 00:00', '16:00 to 01:00', '14:00 to 01:00'] },
        { name: 'De Koninck Antwerp City Brewery', where: 'Mechelsesteenweg 291', note: 'The home of Antwerp’s own bolleke.', hours: ['11:00 to 22:00', '11:00 to 22:00', '11:00 to 22:00'] },
        { name: 'Elfde Gebod', where: 'Torfbrug 10', note: 'Ivy outside, hundreds of saints’ statues inside, next to the cathedral.', hours: ['12:00 to 22:00', '12:00 to 22:00', '12:00 to 22:00'] },
      ],
      waffles: [
        { name: 'Désiré de Lille', where: 'Schrijnwerkersstraat 16', note: 'Waffles and lacquemants in an old tearoom.', hours: ['11:00 to 18:00', '11:00 to 18:00', '11:00 to 19:00'] },
      ],
      chocolate: [
        { name: 'The Chocolate Line', where: 'Meir 50', note: 'Inventive chocolates inside a former royal palace.', hours: ['09:30 to 16:30', 'Closed', '09:30 to 18:30'] },
      ],
      tip: 'Buy chocolates on the 31st before 16:30, for midnight. New Year’s Day is for waffles and beer.',
    },
  },
}
