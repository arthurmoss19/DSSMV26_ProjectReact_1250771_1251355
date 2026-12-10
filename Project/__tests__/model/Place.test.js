import Place from '../../src/model/Place';
import InvalidDataException from '../../src/exceptions/InvalidDataException';

describe('Place', () => {
  test('cria um local válido', () => {
    const place = new Place('t1', 'Torre dos Clérigos', 41.1456, -8.6146);

    expect(place.name).toBe('Torre dos Clérigos');
    expect(place.latitude).toBeCloseTo(41.1456);
    expect(place.isEnriched()).toBe(false);
  });

  test('rejeita nome vazio', () => {
    expect(() => new Place('t1', '   ', 41, -8)).toThrow(InvalidDataException);
  });

  test('rejeita avaliação fora do intervalo 0,5 a 5', () => {
    const place = new Place('t1', 'Local', 41, -8);

    expect(() => {
      place.rating = 0;
    }).toThrow(InvalidDataException);
    expect(() => {
      place.rating = 6;
    }).toThrow(InvalidDataException);
    place.rating = 4.5;
    expect(place.rating).toBe(4.5);
  });

  test('rejeita coordenadas fora dos limites', () => {
    expect(() => new Place('t1', 'Local', 91, 0)).toThrow(InvalidDataException);
    expect(() => new Place('t1', 'Local', 0, -181)).toThrow(InvalidDataException);
  });

  test('fromJson lê a morada e marca o local como enriquecido', () => {
    const place = Place.fromJson({
      _id: 'p1',
      tripId: 't1',
      categoryId: 'c1',
      name: 'Sé do Porto',
      rating: 5,
      latitude: 41.1428,
      longitude: -8.6112,
      address: 'Terreiro da Sé, Porto',
      country: 'Portugal',
      countryCode: 'PRT',
      visitedAt: '2026-05-01',
    });

    expect(place.id).toBe('p1');
    expect(place.isEnriched()).toBe(true);
    expect(place.countryCode).toBe('PRT');
    expect(place.visitedAt).toBe('2026-05-01');
  });

  test('toJson envia as coordenadas e a categoria', () => {
    const place = new Place('t1', 'Local', 40, -8);
    place.categoryId = 'c2';
    place.rating = 3;

    const json = place.toJson();
    expect(json.tripId).toBe('t1');
    expect(json.categoryId).toBe('c2');
    expect(json.rating).toBe(3);
  });
});
