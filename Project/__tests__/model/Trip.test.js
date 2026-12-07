import Trip from '../../src/model/Trip';
import InvalidDataException from '../../src/exceptions/InvalidDataException';

describe('Trip', () => {
  test('cria uma viagem válida e calcula a duração', () => {
    const trip = new Trip(
      'Lisboa',
      'Fim de semana',
      '2026-07-01',
      '2026-07-03',
      'u1',
    );

    expect(trip.title).toBe('Lisboa');
    expect(trip.durationInDays).toBe(3);
    expect(trip.hasId()).toBe(false);
  });

  test('rejeita títulos com menos de três caracteres', () => {
    expect(() => new Trip('ab', '', '2026-07-01', '2026-07-03', 'u1')).toThrow(
      InvalidDataException,
    );
  });

  test('rejeita datas inválidas', () => {
    expect(
      () => new Trip('Lisboa', '', '2026-02-30', '2026-03-01', 'u1'),
    ).toThrow(InvalidDataException);
  });

  test('rejeita data de fim anterior à de início', () => {
    expect(
      () => new Trip('Lisboa', '', '2026-07-05', '2026-07-01', 'u1'),
    ).toThrow(InvalidDataException);
  });

  test('exige ownerId', () => {
    expect(
      () => new Trip('Lisboa', '', '2026-07-01', '2026-07-03', ''),
    ).toThrow(InvalidDataException);
  });

  test('fromJson mapeia _id e toJson devolve o mesmo id', () => {
    const trip = Trip.fromJson({
      _id: 'abc123',
      title: 'Porto',
      description: 'Roteiro',
      startDate: '2026-01-01',
      endDate: '2026-01-02',
      ownerId: 'u9',
    });

    expect(trip.id).toBe('abc123');
    expect(trip.toJson()._id).toBe('abc123');
    expect(trip.toJson().ownerId).toBe('u9');
  });

  test('copy preserva todos os campos', () => {
    const trip = Trip.fromJson({
      _id: 'abc',
      title: 'Porto',
      startDate: '2026-01-01',
      endDate: '2026-01-02',
      ownerId: 'u9',
    });
    const copy = trip.copy();

    expect(copy.id).toBe(trip.id);
    expect(copy.title).toBe(trip.title);
    expect(copy.startDate).toBe(trip.startDate);
    expect(copy.ownerId).toBe(trip.ownerId);
  });
});
