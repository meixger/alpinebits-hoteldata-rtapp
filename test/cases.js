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
var SAMPLE_2022 = 'samples/2022-10/RatePlans-OTA_HotelRatePlanNotifRQ.xml';
var EMOJI_2022 = 'samples/2022-10/RatePlans-OTA_HotelRatePlanNotifRQ-offer-with-emojis.xml';
var OFFSET_2022 = 'samples/2022-10/RatePlans-OTA_HotelRatePlanNotifRQ-min-max-booking-offset.xml';

var SAMPLE_2024 = 'samples/2024-10/RatePlans-OTA_HotelRatePlanNotifRQ.xml';
var EMOJI_2024 = 'samples/2024-10/RatePlans-OTA_HotelRatePlanNotifRQ-offer-with-emojis.xml';
var OFFSET_2024 = 'samples/2024-10/RatePlans-OTA_HotelRatePlanNotifRQ-min-max-booking-offset.xml';

var JOIN_2026 = 'samples/2026-10/RatePlans-OTA_HotelRatePlanNotifRQ-ratePlanJoin.xml';

var SAMPLE_2026 = 'samples/2026-10/RatePlans-OTA_HotelRatePlanNotifRQ.xml';
var EMOJI_2026 = 'samples/2026-10/RatePlans-OTA_HotelRatePlanNotifRQ-offer-with-emojis.xml';
var OFFSET_2026 = 'samples/2026-10/RatePlans-OTA_HotelRatePlanNotifRQ-min-max-booking-offset.xml';
var PETS_2026 = 'samples/2026-10/RatePlans-OTA_HotelRatePlanNotifRQ-pets.xml';
var SPECIAL_2026 = 'samples/2026-10/RatePlans-OTA_HotelRatePlanNotifRQ-special-offer.xml';
var OVERLAY_2026 = 'samples/2026-10/RatePlans-OTA_HotelRatePlanNotifRQ-overlay.xml';
var REMOVE_2026 = 'samples/2026-10/RatePlans-OTA_HotelRatePlanNotifRQ-remove.xml';

var FROM_2022 = ['2022-10', '2024-10', '2026-10'];
var FROM_2024 = ['2024-10', '2026-10'];
var BEFORE_2024 = ['2017-10', '2018-10', '2020-10', '2022-10'];
var BEFORE_2026 = ['2017-10', '2018-10', '2020-10', '2022-10', '2024-10'];
var ONLY_2022_2024 = ['2022-10', '2024-10'];
var ONLY_2024 = ['2024-10'];
var ONLY_2026 = ['2026-10'];

// the pets cases run on the fixture with the 2022-10 / 2024-10 spelling and on the one with the 2026-10 spelling

function pets_cases(file, versions) {
    var p = ' (' + file + ')';
    return [
        {
            name: 'pets: no pets, pets supplements are not applied' + p,
            file: file, occ: ['double', 1, 2, 4, 'undefined'], versions: versions,
            arr: '2014-03-01', dep: '2014-03-06', adults: 2,
            expect: {double: 960}
        },
        {
            name: 'pets: 1 pet in an Open period' + p,
            file: file, occ: ['double', 1, 2, 4, 'undefined'], versions: versions,
            arr: '2014-03-01', dep: '2014-03-06', adults: 2, pets: 1,
            expect: {double: 1025}      // 960 + 5 * 8 + 25
        },
        {
            name: 'pets: 2 pets, per person charge types are applied per pet' + p,
            file: file, occ: ['double', 1, 2, 4, 'undefined'], versions: versions,
            arr: '2014-03-01', dep: '2014-03-06', adults: 2, pets: 2,
            expect: {double: 1065}      // 960 + 5 * 2 * 8 + 25
        },
        {
            name: 'pets: 1 pet, stay touches a Close period' + p,
            file: file, occ: ['double', 1, 2, 4, 'undefined'], versions: versions,
            arr: '2014-03-08', dep: '2014-03-13', adults: 2, pets: 1,
            expect: {}
        },
        {
            name: 'pets: no pets, the Close period does not matter' + p,
            file: file, occ: ['double', 1, 2, 4, 'undefined'], versions: versions,
            arr: '2014-03-08', dep: '2014-03-13', adults: 2,
            expect: {double: 960}
        },
        {
            name: 'pets: 1 pet, departure on the first Close day is allowed' + p,
            file: file, occ: ['double', 1, 2, 4, 'undefined'], versions: versions,
            arr: '2014-03-06', dep: '2014-03-11', adults: 2, pets: 1,
            expect: {double: 1025}
        },
        {
            name: 'pets: 1 pet, period not covered by any pets rule is not restricted' + p,
            file: file, occ: ['double', 1, 2, 4, 'undefined'], versions: versions,
            arr: '2014-03-21', dep: '2014-03-26', adults: 2, pets: 1,
            expect: {double: 1025}
        }
    ];
}
var BEFORE_2022 = ['2017-10', '2018-10', '2020-10'];

module.exports = [].concat(pets_cases('fixtures/pets.xml', ONLY_2022_2024), pets_cases('fixtures/pets-2026.xml', ONLY_2026), [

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

    // official samples (2022-10) ---------------------------------------------------------------------------------

    {
        name: 'sample 2022-10: 2 adults + children 3, 15',
        file: SAMPLE_2022, occ: ['double', 2, 2, 4, 'undefined'],
        arr: '2023-03-03', dep: '2023-03-08', adults: 2, children: [3, 15],
        expect: {double: 1488}
    },
    {
        name: 'sample 2022-10: 2 adults, no children',
        file: SAMPLE_2022, occ: ['double', 2, 2, 2, 'undefined'],
        arr: '2023-03-03', dep: '2023-03-08', adults: 2,
        expect: {double: 960}
    },
    {
        name: 'sample 2022-10: 4 nights violate the booking rule LOS',
        file: SAMPLE_2022, occ: ['double', 2, 2, 4, 'undefined'],
        arr: '2023-03-03', dep: '2023-03-07', adults: 2,
        expect: {}
    },
    {
        name: 'sample 2022-10 (contrib, emojis): 2 adults + children 3, 15',
        file: EMOJI_2022, occ: ['double', 2, 2, 4, 'undefined'],
        arr: '2021-03-03', dep: '2021-03-08', adults: 2, children: [3, 15],
        expect: {double: 1488}
    },
    {
        name: 'sample 2022-10 (contrib, min-max-booking-offset): still without static rate, rejected',
        file: OFFSET_2022, occ: ['FW', 1, 2, 4, 'undefined'],
        arr: '2014-11-03', dep: '2014-11-08', adults: 2,
        error: /static/
    },

    // official samples (2024-10) ---------------------------------------------------------------------------------

    {
        name: 'sample 2024-10 (Full): 2 adults + children 3, 15',
        file: SAMPLE_2024, occ: ['double', 2, 2, 4, 'undefined'], versions: ONLY_2024,
        arr: '2023-03-03', dep: '2023-03-08', adults: 2, children: [3, 15],
        expect: {double: 1488}
    },
    {
        name: 'sample 2024-10 (Full): 2 adults, no children',
        file: SAMPLE_2024, occ: ['double', 2, 2, 2, 'undefined'], versions: ONLY_2024,
        arr: '2023-03-03', dep: '2023-03-08', adults: 2,
        expect: {double: 960}
    },
    {
        name: 'sample 2024-10: RatePlanNotifType Full is not valid before 2024-10',
        file: SAMPLE_2024, occ: ['double', 2, 2, 4, 'undefined'], versions: BEFORE_2024,
        arr: '2023-03-03', dep: '2023-03-08', adults: 2,
        error: /RatePlanNotifType = "New"/
    },
    {
        name: 'sample 2024-10: RatePlanNotifType Full is no longer valid in 2026-10',
        file: SAMPLE_2024, occ: ['double', 2, 2, 4, 'undefined'], versions: ONLY_2026,
        arr: '2023-03-03', dep: '2023-03-08', adults: 2,
        error: /RatePlanNotifType = "New"/
    },
    {
        name: 'sample 2024-10 (contrib, emojis): 2 adults + children 3, 15',
        file: EMOJI_2024, occ: ['double', 2, 2, 4, 'undefined'], versions: ONLY_2024,
        arr: '2021-03-03', dep: '2021-03-08', adults: 2, children: [3, 15],
        expect: {double: 1488}
    },
    {
        name: 'sample 2024-10 (contrib, min-max-booking-offset): still without static rate, rejected',
        file: OFFSET_2024, occ: ['FW', 1, 2, 4, 'undefined'],
        arr: '2014-11-03', dep: '2014-11-08', adults: 2,
        error: /static/
    },
    {
        name: 'item supplement (24) before 2024-10: priced at the first day',
        file: 'fixtures/supplement-item.xml', occ: ['double', 1, 2, 4, 'undefined'], versions: BEFORE_2024,
        arr: '2014-03-03', dep: '2014-03-08', adults: 2,
        expect: {double: 970}       // 960 + 10
    },
    {
        name: 'item supplement (24) since 2024-10: per stay, averaged over the days where it applies',
        file: 'fixtures/supplement-item.xml', occ: ['double', 1, 2, 4, 'undefined'], versions: FROM_2024,
        arr: '2014-03-03', dep: '2014-03-08', adults: 2,
        expect: {double: 973.6}     // 960 + (10 + 10 + 16 + 16 + 16) / 5
    },

    // pets (2022-10, renamed in 2026-10): see pets_cases() ------------------------------------------------------

    {
        name: 'pets: in 2026-10 the old spelling ALPINEBITSEXTRA-PETS is invalid',
        file: 'fixtures/pets.xml', occ: ['double', 1, 2, 4, 'undefined'], versions: ONLY_2026,
        arr: '2014-03-01', dep: '2014-03-06', adults: 2,
        error: /CodeContext/
    },
    {
        name: 'pets: before 2026-10 the new spelling ALPINEBITS-PETS is invalid',
        file: 'fixtures/pets-2026.xml', occ: ['double', 1, 2, 4, 'undefined'], versions: BEFORE_2026,
        arr: '2014-03-01', dep: '2014-03-06', adults: 2,
        error: /CodeContext/
    },
    {
        name: 'pets: before 2022-10 pets booking rules are invalid',
        file: 'fixtures/pets.xml', occ: ['double', 1, 2, 4, 'undefined'], versions: BEFORE_2022,
        arr: '2014-03-01', dep: '2014-03-06', adults: 2,
        error: /CodeContext/
    },
    {
        name: 'pets: before 2022-10 the pets parameter is not allowed',
        file: SAMPLE_2020, occ: ['double', 2, 2, 4, 'undefined'], versions: BEFORE_2022,
        arr: '2014-03-03', dep: '2014-03-08', adults: 2, pets: 1,
        error: /since protocol version 2022-10/
    },

    // official samples (2026-10) ---------------------------------------------------------------------------------

    {
        name: 'sample 2026-10: 2 adults + children 3, 15',
        file: SAMPLE_2026, occ: ['DOUBLE', 2, 2, 4, 'undefined'],
        arr: '2027-03-03', dep: '2027-03-08', adults: 2, children: [3, 15],
        expect: {DOUBLE: 1488}
    },
    {
        name: 'sample 2026-10: 2 adults, no children',
        file: SAMPLE_2026, occ: ['DOUBLE', 2, 2, 2, 'undefined'],
        arr: '2027-03-03', dep: '2027-03-08', adults: 2,
        expect: {DOUBLE: 960}
    },
    {
        name: 'sample 2026-10 (contrib, emojis): 2 adults + children 3, 15',
        file: EMOJI_2026, occ: ['double', 2, 2, 4, 'undefined'],
        arr: '2027-03-03', dep: '2027-03-08', adults: 2, children: [3, 15],
        expect: {double: 1488}
    },
    {
        name: 'sample 2026-10 (contrib, min-max-booking-offset): still without static rate, rejected',
        file: OFFSET_2026, occ: ['FW', 1, 2, 4, 'undefined'],
        arr: '2027-11-03', dep: '2027-11-08', adults: 2,
        error: /static/
    },
    {
        name: 'sample 2026-10 overlay: delta messages cannot be used to compute a cost',
        file: OVERLAY_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'],
        arr: '2027-03-03', dep: '2027-03-08', adults: 2,
        error: /RatePlanNotifType/
    },
    {
        name: 'sample 2026-10 remove: delta messages cannot be used to compute a cost',
        file: REMOVE_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'],
        arr: '2027-03-03', dep: '2027-03-08', adults: 2,
        error: /RatePlanNotifType/
    },
    {
        name: 'sample 2026-10 pets: 2 adults and a pet in autumn (optional pets supplement not applied)',
        file: PETS_2026, occ: ['DOUBLE', 1, 2, 3, 'undefined'], versions: ONLY_2026,
        arr: '2027-11-01', dep: '2027-11-06', adults: 2, pets: 1,
        expect: {DOUBLE: 1050}      // 5 * 2 * 105
    },
    {
        name: 'sample 2026-10 pets: no pets at Christmas',
        file: PETS_2026, occ: ['DOUBLE', 1, 2, 3, 'undefined'], versions: ONLY_2026,
        arr: '2027-12-20', dep: '2027-12-25', adults: 2, pets: 1,
        expect: {}
    },
    {
        name: 'sample 2026-10 pets: Christmas without pets',
        file: PETS_2026, occ: ['DOUBLE', 1, 2, 3, 'undefined'], versions: ONLY_2026,
        arr: '2027-12-20', dep: '2027-12-25', adults: 2,
        expect: {DOUBLE: 1050}
    },
    {
        name: 'sample 2026-10 pets: 1 adult + "child" 5 is 2 adults (offer rule without MinAge)',
        file: PETS_2026, occ: ['DOUBLE', 1, 2, 3, 'undefined'], versions: ONLY_2026,
        arr: '2027-11-01', dep: '2027-11-06', adults: 1, children: [5],
        expect: {DOUBLE: 1050}
    },
    {
        name: 'sample 2026-10 pets: 2 adults + "child" 5 is 3 adults, no AdditionalGuestAmount for adults',
        file: PETS_2026, occ: ['DOUBLE', 1, 2, 3, 'undefined'], versions: ONLY_2026,
        arr: '2027-11-01', dep: '2027-11-06', adults: 2, children: [5],
        expect: {}
    },
    {
        name: 'sample 2026-10 special offers: rejected, ALPINEBITSDOW is only allowed in the static Supplement',
        file: SPECIAL_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'], booking: '2027-01-01',
        arr: '2027-06-05', dep: '2027-06-10', adults: 2,
        error: /PrerequisiteInventory/
    },
    {
        name: 'sample 2026-10 special offers (fixed): booked early, both rate plans',
        file: 'fixtures/special-offer-fixed.xml', occ: ['DOUBLE', 1, 2, 4, 'undefined'], booking: '2027-01-01',
        arr: '2027-06-05', dep: '2027-06-10', adults: 2,
        expect_by_plan: {'EARLYBIRD-2027': {DOUBLE: 990}, 'BIKEWEEKS-2027': {DOUBLE: 1150}}   // 5 * 2 * 99, 5 * 2 * 115
    },
    {
        name: 'sample 2026-10 special offers (fixed): booked 35 days before arrival, no early bird',
        file: 'fixtures/special-offer-fixed.xml', occ: ['DOUBLE', 1, 2, 4, 'undefined'], booking: '2027-05-01',
        arr: '2027-06-05', dep: '2027-06-10', adults: 2,
        expect_by_plan: {'BIKEWEEKS-2027': {DOUBLE: 1150}}
    },

    // MaxAdultOccupancy (2026-10) ---------------------------------------------------------------------------------

    {
        name: 'MaxAdultOccupancy 2: 3 adults are not allowed',
        file: SAMPLE_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'], adult_occ: ['DOUBLE', 2], versions: ONLY_2026,
        arr: '2027-03-03', dep: '2027-03-08', adults: 3,
        expect: {}
    },
    {
        name: 'MaxAdultOccupancy 2: 2 adults + child 3 are allowed',
        file: SAMPLE_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'], adult_occ: ['DOUBLE', 2], versions: ONLY_2026,
        arr: '2027-03-03', dep: '2027-03-08', adults: 2, children: [3],
        expect: {DOUBLE: 1152}      // 5 * (2 * 96 + 38.4)
    },
    {
        name: 'MaxAdultOccupancy 2: 2 adults + "child" 16 (an adult after step 0) are not allowed',
        file: SAMPLE_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'], adult_occ: ['DOUBLE', 2], versions: ONLY_2026,
        arr: '2027-03-03', dep: '2027-03-08', adults: 2, children: [16],
        expect: {}
    },
    {
        name: 'MaxAdultOccupancy 2: 1 adult + child 2 are allowed (promotion happens after the check)',
        file: SAMPLE_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'], adult_occ: ['DOUBLE', 2], versions: ONLY_2026,
        arr: '2027-03-03', dep: '2027-03-08', adults: 1, children: [2],
        expect: {DOUBLE: 960}       // child promoted: 5 * 2 * 96
    },
    {
        name: 'MaxAdultOccupancy is not available before 2026-10',
        file: SAMPLE_2020, occ: ['double', 1, 2, 4, 'undefined'], adult_occ: ['double', 2], versions: BEFORE_2026,
        arr: '2014-03-03', dep: '2014-03-08', adults: 2,
        error: /since protocol version 2026-10/
    },
    {
        name: 'MaxAdultOccupancy must be between std and max',
        file: SAMPLE_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'], adult_occ: ['DOUBLE', 1], versions: ONLY_2026,
        arr: '2027-03-03', dep: '2027-03-08', adults: 2,
        error: /std <= max adult occupancy <= max/
    },

    // family offers and transformation order (changed in 2026-10) ---------------------------------------------------

    {
        name: 'family offer, 1 adult + child 3, std 2: up to 2024-10 the child is promoted to adult first',
        file: 'fixtures/family-mincount-0.xml', occ: ['double', 1, 2, 4, 'undefined'], versions: BEFORE_2026,
        arr: '2014-03-01', dep: '2014-03-06', adults: 1, children: [3],
        expect: {double: 960}       // 5 * 2 * 96
    },
    {
        name: 'family offer, 1 adult + child 3, std 2: since 2026-10 the child goes free first',
        file: 'fixtures/family-mincount-0.xml', occ: ['double', 1, 2, 4, 'undefined'], versions: ONLY_2026,
        arr: '2014-03-01', dep: '2014-03-06', adults: 1, children: [3],
        expect: {double: 480}       // 5 * 96 (per person amount for 2 guests, paid by the adult alone)
    },
    {
        name: 'family offer when the first offer rule does not allow children: accepted up to 2024-10',
        file: 'fixtures/family-no-children.xml', occ: ['double', 1, 2, 4, 'undefined'], versions: BEFORE_2026,
        arr: '2014-03-01', dep: '2014-03-06', adults: 2,
        expect: {double: 960}
    },
    {
        name: 'family offer when the first offer rule does not allow children: invalid since 2026-10',
        file: 'fixtures/family-no-children.xml', occ: ['double', 1, 2, 4, 'undefined'], versions: ONLY_2026,
        arr: '2014-03-01', dep: '2014-03-06', adults: 2,
        error: /family offer requires the first OfferRule to allow children/
    },

    // rate plan joining (sample introduced in 2026-10, but the feature exists since 2017-10) -------------------

    {
        name: 'join sample: Saturday to Saturday, the alternative version uses the master offers (7 = 6 + 1)',
        file: JOIN_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'],
        arr: '2027-01-09', dep: '2027-01-16', adults: 2,
        expect_by_plan: {'STD-HB': {DOUBLE: 1320}, 'STD-BB': {DOUBLE: 1020}}      // 6 * 2 * 110, 6 * 2 * 85
    },
    {
        name: 'join sample: arrival on Saturday, departure on Wednesday is forbidden by the master offer rule',
        file: JOIN_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'],
        arr: '2027-01-09', dep: '2027-01-13', adults: 2,
        expect_by_plan: {}
    },
    {
        name: 'join sample: 1 adult',
        file: JOIN_2026, occ: ['DOUBLE', 1, 2, 4, 'undefined'],
        arr: '2027-01-09', dep: '2027-01-16', adults: 1,
        expect_by_plan: {'STD-HB': {DOUBLE: 780}, 'STD-BB': {DOUBLE: 630}}        // 6 * 130, 6 * 105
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
        name: 'two rate plans for the same room category give one result each',
        file: 'fixtures/two-plans.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-08', adults: 2,
        expect_by_plan: {'FN-7-2': {double: 960}, 'OCC-2-10': {double: 1344}}      // 5 * 192, 7 * 192
    },
    {
        name: 'two rate plans: only the second one is bookable for 1 adult',
        file: 'fixtures/two-plans.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-08', adults: 1,
        expect_by_plan: {'FN-7-2': {double: 530}}      // 5 * 106 (the last 2 of 7 nights are free)
    },
    {
        name: 'invalid MinAdvancedBookingOffset gives a validation error',
        file: 'fixtures/invalid-booking-offset.xml', occ: ['double', 1, 2, 4, 'undefined'],
        arr: '2014-03-01', dep: '2014-03-06', adults: 2,
        error: /invalid MinAdvancedBookingOffset/
    },

    // bug 126 fixtures ----------------------------------------------------------------------------------------

    {
        name: 'bug 126 children as adults standard occupancy 4',
        file: 'fixtures/bug126-E771292-RO.xml', occ: ['D', 2, 4, 4, 'undefined'],
        arr: '2026-11-21', dep: '2026-11-25', adults: 2, children: [5],
        expect: {D: 520}  // Expected 4 nights * 130 per room = 520
    }

]);
