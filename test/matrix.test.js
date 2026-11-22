const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
const fs = require('fs');

const Matrix = require('../src/matrix');
const {
  gauss_forward,
  gauss_backward,
  gauss,
  read_input,
  write_in_file
} = require('../src/gauss_functions');

chai.use(sinonChai);
const { expect } = chai;

describe('Matrix test doubles with Sinon', function () {

  afterEach(function () {
    sinon.restore();
  });

  describe('Mocks on Matrix methods (sinon.mock)', function () {
    it('gauss_forward should call mull_add with expected factor', function () {
      const m = new Matrix(2);
      m.set(0, 0, 2); m.set(0, 1, 1); m.set(0, 2, 5);
      m.set(1, 0, 4); m.set(1, 1, 3); m.set(1, 2, 11);

      const mock = sinon.mock(m);
      // factor d = -(4 / 2) = -2
      mock.expects('mull_add').once().withExactArgs(1, 0, -2);

      gauss_forward(m);
      mock.verify();
    });

    it('gauss_forward should call swap_with_nonzero_row when pivot is zero', function () {
      const m = new Matrix(2);
      m.set(0, 0, 0); m.set(0, 1, 1); m.set(0, 2, 2);
      m.set(1, 0, 3); m.set(1, 1, 4); m.set(1, 2, 5);

      const mock = sinon.mock(m);
      mock.expects('swap_with_nonzero_row').once().withExactArgs(0);
      mock.expects('mull_add').never();

      gauss_forward(m);
      mock.verify();
    });

    it('gauss should verify wrong/zero row checks via mock', function () {
      const m = new Matrix(2);
      m.set(0, 0, 1); m.set(0, 1, 1); m.set(0, 2, 2);
      m.set(1, 0, 0); m.set(1, 1, 0); m.set(1, 2, 5);

      const mock = sinon.mock(m);
      mock.expects('exists_wrong_row').once().returns(true);
      mock.expects('exists_zero_row').never();

      const res = gauss(m);
      expect(res).to.be.null;
      mock.verify();
    });
  });

});
