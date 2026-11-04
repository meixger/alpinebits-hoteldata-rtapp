/*

 rtapp test cases

 each case has:

   name         a short description
   file         the rate plans message (path relative to this directory)
   occ          inventory occupancy (same format as the -i option of cli.js)
   arr, dep     arrival and departure date
   adults       number of adults
   children     children ages (optional)
   booking      booking date (optional, default 2014-01-01)
   versions     protocol versions the case applies to (optional, default all supported versions)
   expect       expected result object (code -> total cost)
   error        alternatively: a regular expression the validation error must match

 expected values are computed by hand following section "Computing the cost of a stay"
 of the AlpineBits HotelData standard

 */

'use strict';

var SAMPLE_2020 = 'samples/2020-10/RatePlans-OTA_HotelRatePlanNotifRQ.xml';
var EMOJI_2020 = 'samples/2020-10/RatePlans-OTA_HotelRatePlanNotifRQ-offer-with-emojis.xml';
var OFFSET_2020 = 'samples/2020-10/RatePlans-MinMaxBookingOffset.xml';

module.exports = [

    // official samples (2020-10) ---------------------------------------------------------------------------------

    {
        name: 'sample: 2 adults + children 3, 15 (per person rates, 5 nights)',
        file: SAMPLE_2020, occ: ['double', 2, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 2, children: [3, 15],
        expect: {double: 1488}      // 5 * (2 * 96 + 38.4 + 67.2)
    },
    {
        name: 'sample: 1 adult',
        file: SAMPLE_2020, occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 1,
        expect: {double: 530}       // 5 * 106
    },
    {
        name: 'sample: 2 adults, no children (std occupancy 2)',
        file: SAMPLE_2020, occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 2,
        expect: {double: 960}       // 5 * 2 * 96
    },
    {
        name: 'sample: 2 adults, no children, room for exactly 2 (min = std = max = 2, no children allowed)',
        file: SAMPLE_2020, occ: ['double', 2, 2, 2, 0],
        arr: '2014-03-03', dep: '2014-03-08', adults: 2,
        expect: {double: 960}
    },
    {
        name: 'sample with per room rates: 2 adults, no children',
        file: 'fixtures/per-room.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 2,
        expect: {double: 480}       // 5 * 96
    },
    {
        name: 'sample with per room rates: 1 adult',
        file: 'fixtures/per-room.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 1,
        expect: {double: 530}       // 5 * 106
    },
    {
        name: 'sample with per room rates: 3 adults',
        file: 'fixtures/per-room.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 3,
        expect: {double: 864}       // 5 * (96 + 76.8)
    },
    {
        name: 'sample: 3 adults (one additional adult)',
        file: SAMPLE_2020, occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 3,
        expect: {double: 1344}      // 5 * (2 * 96 + 76.8)
    },
    {
        name: 'sample: 1 adult + child 2 (child promoted to adult)',
        file: SAMPLE_2020, occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 1, children: [2],
        expect: {double: 960}       // 5 * 2 * 96
    },
    {
        name: 'sample: 1 adult + child 3 with max child occupancy 3 (no promotion)',
        file: SAMPLE_2020, occ: ['double', 1, 2, 4, 3],
        arr: '2014-03-03', dep: '2014-03-08', adults: 1, children: [3],
        expect: {double: 672}       // 5 * (96 + 38.4)
    },
    {
        name: 'sample: 4 nights violate the booking rule LOS',
        file: SAMPLE_2020, occ: ['double', 2, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-07', adults: 2,
        expect: {}
    },
    {
        name: 'sample: a "child" aged 16 is classified as adult by the first offer rule (MinAge 16)',
        file: SAMPLE_2020, occ: ['double', 2, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 2, children: [16],
        expect: {double: 1344}      // 5 * (2 * 96 + 76.8)
    },
    {
        name: 'sample: "children" aged 15 and 16, only the 16 year old is classified as adult',
        file: SAMPLE_2020, occ: ['double', 2, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 1, children: [15, 16],
        expect: {double: 1296}      // 5 * (2 * 96 + 67.2)
    },
    {
        name: 'first offer rule without adult MinAge: all guests are adults',
        file: 'fixtures/all-adults.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 2, children: [5],
        expect: {double: 1344}      // 5 * (2 * 96 + 76.8)
    },
    {
        name: 'first offer rule without adult MinAge: a single "child" is an adult',
        file: 'fixtures/all-adults.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 0, children: [5],
        expect: {double: 530}       // 5 * 106
    },
    {
        name: 'sample (contrib, emojis): 2 adults + children 3, 15',
        file: EMOJI_2020, occ: ['double', 2, 2, 4, 'undefined'],
        arr: '2021-03-03', dep: '2021-03-08', adults: 2, children: [3, 15],
        expect: {double: 1488}
    },
    {
        name: 'sample (contrib, MinMaxBookingOffset): pre-2017-10 format without static rate is rejected',
        file: OFFSET_2020, occ: ['FW', 1, 2, 4, 'undefined'],
        arr: '2014-11-03', dep: '2014-11-08', adults: 2,
        error: /static/
    },

    // regression fixtures ----------------------------------------------------------------------------------------

    {
        name: 'per stay supplements partially covering the stay are averaged over the days they apply',
        file: 'fixtures/supplement-per-stay.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 2,
        expect: {double: 1007.2}    // 960 + CLEAN (20+20+20)/3 + TOWEL 2 * (10+10+16+16+16)/5
    },
    {
        name: 'per stay supplements, stay outside the CLEAN period',
        file: 'fixtures/supplement-per-stay.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-06', dep: '2014-03-11', adults: 2,
        expect: {double: 992}       // 960 + TOWEL 2 * 16
    },
    {
        name: 'supplement without Amount is not available on those dates',
        file: 'fixtures/supplement-no-amount.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-03', dep: '2014-03-08', adults: 2,
        expect: {double: 975}       // 960 + 3 * 5
    },
    {
        name: 'free nights 7/2 with pattern: 6 nights, no discount',
        file: 'fixtures/free-nights-pattern.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-07', adults: 2,
        expect: {double: 1152}      // 6 * 192
    },
    {
        name: 'free nights 7/2 with pattern: 7 nights',
        file: 'fixtures/free-nights-pattern.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-08', adults: 2,
        expect: {double: 960}       // 5 * 192
    },
    {
        name: 'free nights 7/2 with pattern: 13 nights, the pattern applies once only',
        file: 'fixtures/free-nights-pattern.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-14', adults: 2,
        expect: {double: 2112}      // 11 * 192
    },
    {
        name: 'free nights 7/2 with pattern: 14 nights, the pattern applies twice',
        file: 'fixtures/free-nights-pattern.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-15', adults: 2,
        expect: {double: 1920}      // 10 * 192
    },
    {
        name: 'free nights 10/2 without pattern: 9 nights, no discount',
        file: 'fixtures/free-nights-10-2.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-10', adults: 2,
        expect: {double: 1728}      // 9 * 192
    },
    {
        name: 'free nights 10/2 without pattern: 10 nights',
        file: 'fixtures/free-nights-10-2.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-11', adults: 2,
        expect: {double: 1536}      // 8 * 192
    },
    {
        name: 'offer rule adult occupancy 2..10: 2 adults',
        file: 'fixtures/offer-occupancy.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-06', adults: 2,
        expect: {double: 960}
    },
    {
        name: 'offer rule adult occupancy 2..10: 1 adult',
        file: 'fixtures/offer-occupancy.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-06', adults: 1,
        expect: {}
    },
    {
        name: 'family offer with MinCount 0: child 3 goes free',
        file: 'fixtures/family-mincount-0.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-06', adults: 2, children: [3],
        expect: {double: 960}       // 5 * 2 * 96
    },
    {
        name: 'family offer with MinCount 0: child 7 pays',
        file: 'fixtures/family-mincount-0.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-06', adults: 2, children: [7],
        expect: {double: 1200}      // 5 * (2 * 96 + 48)
    },
    {
        name: 'invalid MinAdvancedBookingOffset gives a validation error',
        file: 'fixtures/invalid-booking-offset.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-06', adults: 2,
        error: /invalid MinAdvancedBookingOffset/
    }

];
