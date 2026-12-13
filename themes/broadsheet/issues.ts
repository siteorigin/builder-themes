/** The quarterly's earlier numbers. Three pieces from each table of contents. */
type Piece = [title: string, writer: string];

function issue(number: string, date: string, title: string, ...pieces: Piece[]) {
  return {
    number,
    date,
    title,
    contents: [{
      type: 'ul',
      items: pieces.map(([name, writer]) => [{ text: `${name}, ` }, { text: writer, em: true }])
    }]
  };
}

export const EARLIER_ISSUES = [
  issue('11', 'Spring 2026', 'A place to sit',
    ['The bench at the end of the line', 'Priya Natarajan'],
    ['Six waiting rooms', 'Mara Quinn'],
    ['The last chair maker on Pine Street', 'Daniel Reyes']),
  issue('10', 'Winter 2025', 'In the dark',
    ['An hour with the lamplighter', 'Joel Okafor'],
    ['What the night shift eats', 'Mina Park'],
    ['The stars above the ring road', 'Ruth Ainsley']),
  issue('9', 'Autumn 2025', 'Stacks',
    ['Three floors of lost property', 'Hannah Okafor'],
    ['How to move a library', 'Tomas Lindqvist'],
    ['The newspaper room', 'Samuel Petrakis']),
  issue('8', 'Summer 2025', 'Fresh water',
    ['Following the aqueduct on foot', 'Ruth Ainsley'],
    ['At the public baths', 'Priya Natarajan'],
    ['The taste of tap water', 'Célia Martin']),
  issue('7', 'Spring 2025', 'First light',
    ['Four in the morning at the flower market', 'Mara Quinn'],
    ['Before the shutters go up', 'Mina Park'],
    ['A baker’s week', 'Daniel Reyes']),
  issue('6', 'Winter 2024', 'The warmest room',
    ['A boiler man’s December', 'Joel Okafor'],
    ['All the fires in the city', 'Hannah Okafor'],
    ['Where the dogs sleep', 'Priya Natarajan']),
  issue('5', 'Autumn 2024', 'Second lives',
    ['The button tin', 'Mina Park'],
    ['A repair shop for radios', 'Tomas Lindqvist'],
    ['The last rag merchant', 'Samuel Petrakis']),
  issue('4', 'Summer 2024', 'On the roof',
    ['From the water tower', 'Daniel Reyes'],
    ['The high gardens', 'Ruth Ainsley'],
    ['A summer with the swifts', 'Célia Martin']),
  issue('3', 'Spring 2024', 'Street names',
    ['The sign painter’s alphabet', 'Mara Quinn'],
    ['A square named twice', 'Samuel Petrakis'],
    ['The lane at the back of the map', 'Priya Natarajan']),
  issue('2', 'Winter 2023', 'Last orders',
    ['The café across from the docks', 'Célia Martin'],
    ['A closing bell for the market', 'Hannah Okafor'],
    ['Five minutes before midnight', 'Joel Okafor']),
  issue('1', 'Autumn 2023', 'The block',
    ['Everyone on Wren Street', 'Ruth Ainsley'],
    ['The length of a city block', 'Tomas Lindqvist'],
    ['A door that opens both ways', 'Daniel Reyes'])
];
