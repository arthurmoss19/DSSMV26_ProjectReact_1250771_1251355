import Config from '../../src/config/Config';
import TripRepository from '../../src/repository/TripRepository';
import PlaceRepository from '../../src/repository/PlaceRepository';
import CategoryRepository from '../../src/repository/CategoryRepository';
import Place from '../../src/model/Place';

let db;
let calls;

function fakeFetch(url, options) {
  const parsed = new URL(url);
  const [, , collection, id] = parsed.pathname.split('/');
  const method = options.method;
  calls.push(method + ' ' + collection + (id ? '/' + id : ''));
  let result = null;
  if (method === 'GET' && !id) {
    const query = JSON.parse(parsed.searchParams.get('q') || '{}');
    result = db[collection].filter((row) =>
      Object.keys(query).every((key) => row[key] === query[key]),
    );
  } else if (method === 'DELETE') {
    db[collection] = db[collection].filter((row) => row._id !== id);
    result = {};
  } else if (method === 'PATCH') {
    result = db[collection].find((row) => row._id === id);
    Object.assign(result, JSON.parse(options.body));
  } else if (method === 'POST') {
    const body = JSON.parse(options.body);
    const rows = Array.isArray(body) ? body : [body];
    rows.forEach((row, index) => {
      row._id = collection + '_' + (db[collection].length + index);
    });
    db[collection].push(...rows);
    result = rows;
  }
  return Promise.resolve({
    ok: true,
    status: 200,
    text: () => Promise.resolve(JSON.stringify(result)),
  });
}

function run(action) {
  return new Promise((resolve, reject) =>
    action({onSuccess: resolve, onError: reject}),
  );
}

beforeEach(() => {
  Config.RESTDB_KEY = 'chave-de-teste';
  calls = [];
  db = {
    trips: [{_id: 't1', title: 'Lisboa'}],
    places: [
      {_id: 'p1', tripId: 't1', name: 'Sé', latitude: 1, longitude: 2, rating: 4, categoryId: 'c1'},
      {_id: 'p2', tripId: 't1', name: 'Belém', latitude: 1, longitude: 2, rating: 5, categoryId: 'c1'},
      {_id: 'p3', tripId: 't2', name: 'Porto', latitude: 1, longitude: 2, rating: 3, categoryId: 'c1'},
    ],
    photos: [
      {_id: 'f1', placeId: 'p1', mediaId: 'https://i.ibb.co/a.jpg'},
      {_id: 'f2', placeId: 'p2', mediaId: 'https://i.ibb.co/b.jpg'},
      {_id: 'f3', placeId: 'p3', mediaId: 'https://i.ibb.co/c.jpg'},
    ],
    categories: [],
  };
  global.fetch = fakeFetch;
});

describe('TripRepository.delete', () => {
  test('apaga as fotografias e os locais da viagem antes da viagem', async () => {
    await run((callback) => new TripRepository().delete('t1', callback));

    expect(db.trips).toHaveLength(0);
    expect(db.places.map((place) => place._id)).toEqual(['p3']);
    expect(db.photos.map((photo) => photo._id)).toEqual(['f3']);
    expect(calls[calls.length - 1]).toBe('DELETE trips/t1');
  });
});

describe('PlaceRepository.update', () => {
  test('envia também a posição e a morada', async () => {
    const place = Place.fromJson(db.places[0]);
    place.latitude = 41.15;
    place.longitude = -8.61;
    place.address = 'Rua de Santa Catarina, Porto';
    place.country = 'Portugal';
    place.countryCode = 'PRT';

    await run((callback) => new PlaceRepository().update(place, callback));

    expect(db.places[0].latitude).toBe(41.15);
    expect(db.places[0].longitude).toBe(-8.61);
    expect(db.places[0].address).toBe('Rua de Santa Catarina, Porto');
    expect(db.places[0].country).toBe('Portugal');
  });
});

describe('CategoryRepository', () => {
  test('cria as categorias por omissão quando a coleção está vazia', async () => {
    const list = await run((callback) => new CategoryRepository().getAll(callback));

    expect(list).toHaveLength(7);
    expect(list.some((category) => CategoryRepository.isLocalId(category.id))).toBe(false);
  });

  test('distingue ids locais de ids da RestDB', () => {
    expect(CategoryRepository.isLocalId(CategoryRepository.defaults()[0].id)).toBe(true);
    expect(CategoryRepository.isLocalId('5f8d0d55b54764421b7156c9')).toBe(false);
  });
});
