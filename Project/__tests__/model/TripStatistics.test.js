import TripStatistics from '../../src/model/TripStatistics';
import Place from '../../src/model/Place';
import Trip from '../../src/model/Trip';

function place(name, lat, lon, rating, countryCode) {
  const item = new Place('t1', name, lat, lon);
  item.categoryId = 'c1';
  item.rating = rating;
  item.countryCode = countryCode;
  return item;
}

describe('TripStatistics', () => {
  test('agrega locais, países, distância e avaliação', () => {
    const places = [
      place('Lisboa', 38.7223, -9.1393, 5, 'PRT'),
      place('Porto', 41.1579, -8.6291, 3, 'PRT'),
      place('Paris', 48.8566, 2.3522, 4, 'FRA'),
    ];
    const trip = new Trip('Europa', '', '2026-07-01', '2026-07-10', 'u1');

    const stats = new TripStatistics(places, trip);

    expect(stats.placeCount).toBe(3);
    expect(stats.countryCount).toBe(2);
    expect(stats.dayCount).toBe(10);
    expect(stats.averageRating).toBe(4);
    expect(stats.totalDistanceKm).toBeGreaterThan(1000);
    expect(stats.isEmpty()).toBe(false);
  });

  test('sem locais devolve valores neutros', () => {
    const trip = new Trip('Vazia', '', '2026-07-01', '2026-07-01', 'u1');
    const stats = new TripStatistics([], trip);

    expect(stats.placeCount).toBe(0);
    expect(stats.countryCount).toBe(0);
    expect(stats.totalDistanceKm).toBe(0);
    expect(stats.averageRating).toBe(0);
    expect(stats.dayCount).toBe(1);
    expect(stats.isEmpty()).toBe(true);
  });
});
