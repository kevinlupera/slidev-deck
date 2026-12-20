import test from 'node:test'
import assert from 'node:assert/strict'
import { findZipUrl, matchIcon } from './icon-sources.mjs'

test('finds the current zip on the official pages and the fixed gcp url', () => {
  const aws = '<a href="https://d1.awsstatic.com/x/Icon-package_07312026.abc.zip">Download</a>'
  assert.match(findZipUrl('aws', aws), /Icon-package_07312026/)
  assert.match(findZipUrl('azure', '<a href="https://arch-center.azureedge.net/icons/Azure_Public_Service_Icons_V25.zip">'), /V25\.zip/)
  assert.match(findZipUrl('gcp', ''), /core-products-icons\.zip/)
  assert.throws(() => findZipUrl('aws', '<html></html>'), /--from/)
})

test('aws: service stem resolves to the Arch_ 48px icon, not a Res_ one', () => {
  const files = ['R/Res_AWS-IoT_Lambda_Function_48.svg', 'A/Arch_Compute/48/Arch_AWS-Lambda_48.svg']
  assert.equal(matchIcon('aws', 'AWS-Lambda', files), 'A/Arch_Compute/48/Arch_AWS-Lambda_48.svg')
  assert.equal(matchIcon('aws', 'Nope', files), undefined)
})

test('azure: stem matches the numbered file name exactly, case-insensitive', () => {
  const files = ['Icons/compute/10029-icon-service-Function-Apps.svg', 'Icons/other/01001-icon-service-Azure-Network-Function-Manager-Functions.svg']
  assert.equal(matchIcon('azure', 'function-apps', files), 'Icons/compute/10029-icon-service-Function-Apps.svg')
  assert.equal(matchIcon('azure', 'Functions', files), undefined)
})

test('gcp: stem matches the product folder and prefers the color svg', () => {
  const files = ['Unique Icons/Cloud Run/SVG/CloudRun-512-color-rgb.svg', 'Unique Icons/Cloud Run/PNG/CloudRun.png']
  assert.equal(matchIcon('gcp', 'Cloud-Run', files), 'Unique Icons/Cloud Run/SVG/CloudRun-512-color-rgb.svg')
})
