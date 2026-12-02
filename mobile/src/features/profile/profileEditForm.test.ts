import { describe, expect, it } from 'vitest';
import {
  buildProfileUpdateRequest,
  filterLocalidadesByProvincia,
  findProvinciaForLocalidad,
  validateProfileEditForm,
} from './profileEditForm';

describe('profile edit form', () => {
  const localidades = [
    { loc_id: 1, loc_nom: 'Centro', pro_id: 10 },
    { loc_id: 2, loc_nom: 'Norte', pro_id: 10 },
    { loc_id: 3, loc_nom: 'Sur', pro_id: 20 },
  ];

  it('builds backend update request', () => {
    const request = buildProfileUpdateRequest({
      firstName: 'Ana',
      lastName: 'Pérez',
      phone: '11 2233-4455',
      provinciaId: 10,
      localidadId: 2,
    });

    expect(request).toEqual({
      usu_nombre: 'Ana',
      usu_apellido: 'Pérez',
      usu_cel: '1122334455',
      usu_loc_id: 2,
    });
  });

  it('validates local fields before mutation', () => {
    const result = validateProfileEditForm({
      firstName: 'A',
      lastName: '',
      phone: 'abc',
      localidadId: 0,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.firstName).toBeTruthy();
      expect(result.errors.lastName).toBeTruthy();
      expect(result.errors.phone).toBeTruthy();
      expect(result.errors.localidadId).toBeTruthy();
    }
  });

  it('filters localidades by provincia and resolves provincia from localidad', () => {
    expect(filterLocalidadesByProvincia(localidades, 10).map((item) => item.loc_id)).toEqual([1, 2]);
    expect(findProvinciaForLocalidad(localidades, 3)).toBe(20);
  });
});
