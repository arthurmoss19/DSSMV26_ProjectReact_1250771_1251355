import reducer, {initialState} from '../../src/flux/Reducer';
import {
  bootFinished,
  goBack,
  loginSuccess,
  logout,
  navigate,
  setLoading,
  tripsLoaded,
} from '../../src/flux/Actions';
import User from '../../src/model/User';
import Trip from '../../src/model/Trip';

describe('Reducer (Flux)', () => {
  test('SET_LOADING atualiza a chave sem mutar o estado', () => {
    const next = reducer(initialState, setLoading('trips', true));

    expect(next.loading.trips).toBe(true);
    expect(initialState.loading.trips).toBe(false);
    expect(next).not.toBe(initialState);
    expect(next.loading).not.toBe(initialState.loading);
  });

  test('NAVIGATE empilha a rota anterior e GO_BACK volta atrás', () => {
    const pushed = reducer(initialState, navigate('TripDetail', {tripId: 't1'}));

    expect(pushed.route).toEqual({name: 'TripDetail', params: {tripId: 't1'}});
    expect(pushed.history).toHaveLength(1);

    const back = reducer(pushed, goBack());
    expect(back.route.name).toBe('Login');
    expect(back.history).toHaveLength(0);
  });

  test('GO_BACK sem histórico mantém o estado', () => {
    const next = reducer(initialState, goBack());
    expect(next).toBe(initialState);
  });

  test('LOGIN_SUCCESS guarda a sessão e abre a lista de viagens', () => {
    const user = new User('Ana Silva', 'ana@example.pt', 'hash');
    user.id = 'u1';

    const next = reducer(initialState, loginSuccess(user));

    expect(next.session).toEqual({
      userId: 'u1',
      userName: 'Ana Silva',
      userEmail: 'ana@example.pt',
    });
    expect(next.route.name).toBe('TripList');
    expect(next.history).toHaveLength(0);
  });

  test('TRIPS_LOADED substitui a lista de viagens', () => {
    const trip = new Trip('Porto', '', '2026-01-01', '2026-01-03', 'u1');
    const next = reducer(initialState, tripsLoaded([trip]));

    expect(next.trips).toHaveLength(1);
    expect(next.trips[0].title).toBe('Porto');
  });

  test('LOGOUT limpa a sessão e os dados', () => {
    const logged = reducer(
      initialState,
      loginSuccess(Object.assign(new User('Ana Silva', 'ana@example.pt', 'h'), {id: 'u1'})),
    );
    const next = reducer(logged, logout());

    expect(next.session.userId).toBeNull();
    expect(next.route.name).toBe('Login');
    expect(next.trips).toHaveLength(0);
    expect(next.booting).toBe(false);
  });

  test('BOOT_FINISHED abre o login sem sessão e as viagens com sessão', () => {
    const guest = reducer(initialState, bootFinished(null));
    expect(guest.booting).toBe(false);
    expect(guest.route.name).toBe('Login');

    const authenticated = reducer(
      initialState,
      bootFinished({userId: 'u1', userName: 'Ana', userEmail: 'ana@example.pt'}),
    );
    expect(authenticated.route.name).toBe('TripList');
  });

  test('uma ação desconhecida devolve exatamente o mesmo estado', () => {
    const next = reducer(initialState, {type: 'DESCONHECIDA'});
    expect(next).toBe(initialState);
  });
});
