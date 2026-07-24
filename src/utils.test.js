import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeDigits, isValidPhone, serverMessage } from './utils.js'

test('normalizeDigits', () => {
  assert.equal(normalizeDigits('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789')
  assert.equal(normalizeDigits('٠٩١٢٣٤٥٦٧٨٩'), '09123456789')
  assert.equal(normalizeDigits('0912۳۴۵۶۷۸۹'), '09123456789')
  assert.equal(normalizeDigits('09123456789'), '09123456789')
  assert.equal(normalizeDigits(''), '')
})

test('isValidPhone', () => {
  assert.ok(isValidPhone('09123456789'))
  assert.ok(isValidPhone('09991234567'))
  assert.ok(!isValidPhone('0912'))
  assert.ok(!isValidPhone('9123456789'))
  assert.ok(!isValidPhone('091234567891'))
  assert.ok(!isValidPhone('08123456789'))
  assert.ok(!isValidPhone('0912345678a'))
  assert.ok(!isValidPhone('۰۹۱۲۳۴۵۶۷۸۹')) // must be normalized first
})

test('serverMessage reads patch’s envelope', () => {
  // captured from the live API: POST /api/v1/otp/request with an empty body
  assert.equal(
    serverMessage(
      '{"details":[{"loc":"phoneNumber","type":"must not be blank",' +
        '"parameters":{"field":"phoneNumber"}}],"errorCode":null,' +
        '"errorMessage":"must not be blank","extraInfo":null}',
    ),
    'phoneNumber: must not be blank',
  )
  // malformed JSON sent to the same endpoint — every field comes back null
  assert.equal(
    serverMessage('{"details":[{"loc":null,"type":null,"parameters":null}],"errorMessage":null}'),
    null,
  )
  assert.equal(serverMessage('{"details":[],"errorMessage":"شماره نامعتبر است"}'), 'شماره نامعتبر است')
})

test('serverMessage', () => {
  // Spring bean-validation — the shape that actually explains a 400
  assert.equal(
    serverMessage(
      JSON.stringify({
        status: 400,
        message: 'Validation failed',
        errors: [
          { field: 'birthDate', defaultMessage: 'must be a past date' },
          { field: 'gender', defaultMessage: 'must not be null' },
        ],
      }),
    ),
    'birthDate: must be a past date؛ gender: must not be null',
  )
  // field detail wins over the vague top-level message
  assert.equal(
    serverMessage(JSON.stringify({ message: 'Bad Request', errors: ['skillLevel is invalid'] })),
    'skillLevel is invalid',
  )
  // RFC-7807 problem detail
  assert.equal(serverMessage(JSON.stringify({ detail: 'Unknown city id' })), 'Unknown city id')
  assert.equal(serverMessage(JSON.stringify({ message: 'کد نامعتبر است' })), 'کد نامعتبر است')
  // nothing readable
  assert.equal(serverMessage('<html>502</html>'), null)
  assert.equal(serverMessage(''), null)
  assert.equal(serverMessage(JSON.stringify({ status: 400, errors: [] })), null)
})
