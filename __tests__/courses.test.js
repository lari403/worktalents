const { filterCourses, seedGestorIfMissing } = require('../scripts/courses');

describe('courses utilities', () => {
  test('filterCourses filters by query and status', () => {
    const list = [
      { id:1, title: 'JavaScript Básico', description: 'Introdução', status:'published' },
      { id:2, title: 'Node Avançado', description: 'Back-end', status:'draft' },
      { id:3, title: 'HTML e CSS', description: 'Front-end', status:'published' }
    ];

    // no filter -> all
    expect(filterCourses(list,'','all').length).toBe(3);

    // search JS -> matches JavaScript
    expect(filterCourses(list,'javascript','all').length).toBe(1);

    // status published only
    expect(filterCourses(list,'','published').length).toBe(2);

    // combine query + status
    expect(filterCourses(list,'front','published').length).toBe(1);
  });

  test('seedGestorIfMissing adds gestor when absent and respects provided hashFn', async () => {
    const users = [{ name:'A', email:'a@x', role:'user' }];
    const fakeHash = async (pw) => 'HASHED:' + pw;
    const res = await seedGestorIfMissing(users, fakeHash);
    expect(res.length).toBe(2);
    const gestor = res.find(u=>u.role==='gestor');
    expect(gestor).toBeDefined();
  expect(gestor.email).toBe('gestor@worktalents');
    expect(gestor.passwordHash).toBe('HASHED:Gestor@123');

    // if already has gestor, should return unchanged (length remains)
    const withGestor = await seedGestorIfMissing(res, fakeHash);
    expect(withGestor.length).toBe(2);
  });
});
