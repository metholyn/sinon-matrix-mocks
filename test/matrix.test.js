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

  describe('Stubs on Matrix and fs (sinon.stub)', function () {
    it('gauss_backward should compute solution using stubbed get/get_rows/get_cols', function () {
      const m = new Matrix(2);
      sinon.stub(m, 'get_rows').returns(2);
      sinon.stub(m, 'get_cols').returns(3);

      // Upper triangular system:
      // 2x + 1y = 5
      // 0x + 3y = 6  => y = 2, x = 1.5
      const getStub = sinon.stub(m, 'get');
      getStub.withArgs(0, 0).returns(2);
      getStub.withArgs(0, 1).returns(1);
      getStub.withArgs(0, 2).returns(5);
      getStub.withArgs(1, 1).returns(3);
      getStub.withArgs(1, 2).returns(6);

      const solution = gauss_backward(m);
      expect(solution).to.deep.equal([1.5, 2]);
      expect(getStub).to.have.been.called;
    });

    it('gauss should return null when exists_zero_row is stubbed to true', function () {
      const m = new Matrix(2);
      m.set(0, 0, 1); m.set(0, 1, 2); m.set(0, 2, 3);
      m.set(1, 0, 2); m.set(1, 1, 4); m.set(1, 2, 6);

      const wrongStub = sinon.stub(m, 'exists_wrong_row').returns(false);
      const zeroStub = sinon.stub(m, 'exists_zero_row').returns(true);

      const result = gauss(m);
      expect(result).to.be.null;
      expect(wrongStub).to.have.been.calledOnce;
      expect(zeroStub).to.have.been.calledOnce;
      expect(wrongStub).to.have.been.calledBefore(zeroStub);
    });

    it('read_input should parse matrix from stubbed input.txt', function () {
      const fakeContent = '2\n1 2 3\n4 5 6\n';
      const readStub = sinon.stub(fs, 'readFileSync').returns(fakeContent);

      const m = read_input();
      expect(readStub).to.have.been.calledOnceWith('input.txt', 'utf8');
      expect(m.get_rows()).to.equal(2);
      expect(m.get(0, 2)).to.equal(3);
      expect(m.get(1, 0)).to.equal(4);
    });

    it('write_in_file should write "no solution" via stubbed fs when result is null', function () {
      sinon.stub(fs, 'readFileSync').returns('2\n1 1 2\n1 1 5\n');
      const writeStub = sinon.stub(fs, 'writeFileSync');

      write_in_file(null);
      expect(writeStub).to.have.been.calledOnceWithExactly('output.txt', 'no solution');
    });
  });

});
