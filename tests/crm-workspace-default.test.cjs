const test = require('node:test')
const assert = require('node:assert/strict')
const { loadInitialWorkspace, workspaceHref } = require('../operations.js')

const employee = '100000000000000000000001'
const company = '200000000000000000000002'
const other = '300000000000000000000003'
function fixture(memberships = [], failure) {
 const spaces = [employee, ...memberships].map(id => ({ id }))
 const own = { actor: employee, workspaceId: employee, role: 'Owner', spaces, leads: [{ id: 'personal-fixture' }] }
 const shared = { actor: employee, workspaceId: company, role: 'Sales', spaces, leads: [{ id: 'assigned-fixture' }] }
 const calls = []
 async function request(body) {
  calls.push(body)
  if (!body.workspaceId) return own
  if (failure) throw failure
  return { ...shared, workspaceId: body.workspaceId }
 }
 return { request, calls, own, shared }
}
test('fresh sign-in opens the sole accessible shared workspace, with its assigned lead', async () => {
 const { request, calls, shared } = fixture([company])
 assert.deepEqual(await loadInitialWorkspace(request, ''), shared)
 assert.deepEqual(calls, [{ action: 'dashboard' }, { action: 'dashboard', workspaceId: company }])
})
test('owner with no shared workspaces keeps the original landing page', async () => {
 const { request, own, calls } = fixture()
 assert.equal(await loadInitialWorkspace(request, ''), own)
 assert.equal(calls.length, 1)
})
test('multiple shared workspaces are never selected arbitrarily', async () => {
 const { request, own, calls } = fixture([company, other])
 assert.equal(await loadInitialWorkspace(request, ''), own)
 assert.equal(calls.length, 1)
})
test('the workspace switcher can still deliberately open My workspace', async () => {
 const { request, own, calls } = fixture([company])
 const search = workspaceHref(employee, employee).split('workspace.html')[1]
 assert.equal(search, '?personal=1')
 assert.equal(await loadInitialWorkspace(request, search), own)
 assert.equal(calls.length, 1)
})
test('explicit shared workspace link skips the personal lookup', async () => {
 const { request, calls } = fixture([company, other])
 const search = workspaceHref(other, employee).split('workspace.html')[1]
 assert.equal((await loadInitialWorkspace(request, search)).workspaceId, other)
 assert.deepEqual(calls, [{ action: 'dashboard', workspaceId: other }])
})
test('a denied or unavailable shared workspace is not replaced silently by personal records', async () => {
 const failure = new Error('Shared workspace unavailable')
 const { request, calls } = fixture([company], failure)
 await assert.rejects(loadInitialWorkspace(request, ''), failure)
 assert.equal(calls.length, 2)
})
test('only authorized workspace choices returned by the API are considered for auto-selection', async () => {
 const { request, calls } = fixture([company, company])
 assert.equal((await loadInitialWorkspace(request, '')).workspaceId, company)
 assert.deepEqual(calls, [{ action: 'dashboard' }, { action: 'dashboard', workspaceId: company }])
})
