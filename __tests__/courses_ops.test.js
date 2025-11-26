const { createLocalCourse, updateLocalCourse, deleteLocalCourse } = require('../scripts/courses');

describe('courses local CRUD', ()=>{
  beforeEach(()=>{
    // reset demo courses store by direct require of utils ls_set
    const { ls_set } = require('../scripts/utils');
    ls_set('cm_demo_courses', []);
  });

  test('createLocalCourse adds and returns item', ()=>{
    const item = createLocalCourse({ title:'X', description:'Y', status:'draft' });
    expect(item).toBeDefined();
    expect(item.id).toBeDefined();
    const list = require('../scripts/utils').ls_get('cm_demo_courses', []);
    expect(list.length).toBe(1);
    expect(list[0].title).toBe('X');
  });

  test('updateLocalCourse updates fields', ()=>{
    const item = createLocalCourse({ title:'AAA', description:'B', status:'draft' });
    const updated = updateLocalCourse(item.id, { title:'BBB', status:'published' });
    expect(updated.title).toBe('BBB');
    expect(updated.status).toBe('published');
  });

  test('deleteLocalCourse removes and returns true', ()=>{
    const item = createLocalCourse({ title:'ToRemove' });
    const ok = deleteLocalCourse(item.id);
    expect(ok).toBe(true);
    const list = require('../scripts/utils').ls_get('cm_demo_courses', []);
    expect(list.length).toBe(0);
  });
});
