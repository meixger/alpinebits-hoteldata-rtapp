import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import engine from './lib/engine';

// rate E771292-RO is for exactly 4 nights
const path = './tests/hotel_wh/E771292-RO.xml';
const rate = readFileSync(path, 'utf8');
const invTypeCode = 'D';
const jobDefaults = {
    rpmsg_data: rate,
    arrival: '2026-11-21',
    departure: '2026-11-25',
    occupancy: Object.values({invTypeCode, minOccupancy: 1, stdOccupancy: 4, maxOccupancy: 4, maxChild: undefined}),
    booking_date: undefined,
    protocol_version: '2018-10'
};

// expected: promote the child to an adult rate, match <BaseByGuestAmt NumberOfGuests="3" AmountAfterTax="130.00" AgeQualifyingCode="10" />
// actual: according to OfferRule restrictions, all guests are considered adults - however, children are present in the stay -> skipping
// question: why is the child not promoted to an adult rate? See https://gitlab.com/alpinebits/hoteldata/standard-specification/-/issues/126
test('#1 2 adults and 1 child (issue 126)', () => {
    const job = {...jobDefaults, num_adults: 2, children_ages: [5]};
    const outcome = engine.run(job);
    expect(outcome.result[invTypeCode], 'Expected 4 nights * 130 per room = 520.\n' + outcome.info2).toBe(520);
});

// expected: match <BaseByGuestAmt NumberOfGuests="3" AmountAfterTax="130.00" AgeQualifyingCode="10" />
// actual: passed
test('#2 3 adults', () => {
    const job = {...jobDefaults, num_adults: 3, children_ages: []};
    const outcome = engine.run(job);
    expect(outcome.result[invTypeCode], 'Expected 4 nights * 130 per room = 520.\n' + outcome.info2).toBe(520);
});

// expected: match <BaseByGuestAmt NumberOfGuests="2" AmountAfterTax="100.00" AgeQualifyingCode="10" />
// actual: passed
test('#3 2 adults', () => {
    const job = {...jobDefaults, num_adults: 2, children_ages: []};
    const outcome = engine.run(job);
    expect(outcome.result[invTypeCode], 'Expected 4 nights * 100 per room = 400.\n' + outcome.info2).toBe(400);
});
