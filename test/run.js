/*

 rtapp test runner

 usage: node test/run.js [-v]

 runs every case in test/cases.js against every protocol version the case
 applies to (by default: all versions supported by the engine) and compares
 the result (or the validation error) with the expected one

 */

'use strict';

var path = require('path');
var fs = require('fs');
var engine = require('../lib/engine');
var cases = require('./cases');

var verbose = process.argv.indexOf('-v') !== -1;

var versions_all = engine.SUPPORTED_VERSIONS;

var n_ok = 0, n_fail = 0;

function sorted_deep(o) {
    if (o === null || typeof o !== 'object') {
        return o;
    }
    var r = {};
    Object.keys(o).sort().forEach(function (k) {
        r[k] = sorted_deep(o[k]);
    });
    return r;
}

cases.forEach(function (tc) {

    var versions = (tc.versions || versions_all).filter(function (v) {
        return versions_all.indexOf(v) !== -1;
    });

    var xml = fs.readFileSync(path.join(__dirname, tc.file), 'utf8');

    versions.forEach(function (v) {

        var label = '[' + v + '] ' + tc.name;
        var got, err;

        try {
            got = engine.run({
                rpmsg_data: xml,
                arrival: tc.arr,
                departure: tc.dep,
                num_adults: tc.adults,
                children_ages: (tc.children || []).slice(),
                occupancy: tc.occ.slice(),
                booking_date: tc.booking || '2014-01-01',
                protocol_version: v,
                pets: tc.pets,
                adult_occupancy: tc.adult_occ
            });
        } catch (ex) {
            err = String(ex);
        }

        var ok;
        // expect is compared to the result by InvTypeCode, expect_by_plan to the result by RatePlanCode
        var res = (err === undefined ? (tc.expect_by_plan !== undefined ? got.result_by_plan : got.result) : undefined);
        var exp = (tc.expect_by_plan !== undefined ? tc.expect_by_plan : tc.expect);

        if (tc.error !== undefined) {
            ok = err !== undefined && tc.error.test(err);
        } else {
            ok = err === undefined && JSON.stringify(sorted_deep(res)) === JSON.stringify(sorted_deep(exp));
        }

        if (ok) {
            n_ok++;
            if (verbose) {
                console.log('ok   ' + label);
            }
        } else {
            n_fail++;
            console.log('FAIL ' + label);
            console.log('     expected: ' + (tc.error !== undefined ? 'error matching ' + tc.error : JSON.stringify(exp)));
            console.log('     got:      ' + (err !== undefined ? 'error: ' + err : JSON.stringify(res)));
            if (verbose && got) {
                console.log(got.info2);
            }
        }

    });

});

console.log();
console.log(n_ok + ' passed, ' + n_fail + ' failed');

process.exit(n_fail === 0 ? 0 : 1);
