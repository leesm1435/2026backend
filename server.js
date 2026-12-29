// 0. 환경변수(.env) 로드
require('dotenv').config();

// 1. express 서버 설정
const express = require('express'); // express 기본 라우팅
const app = express(); // express객체 생성
const port = process.env.PORT || 9070; // backend 기본 포트번호 설정
const bcrypt = require('bcrypt'); //해시 암호화
const jwt = require('jsonwebtoken'); // 인증시 토큰 생성을 위함
const SECRET_KEY = process.env.SECRET_KEY; //JWT 서명시 사용할 비밀 키

if (!SECRET_KEY) {
  console.error('환경변수 SECRET_KEY가 설정되지 않았습니다. .env 파일을 확인하세요.');
  process.exit(1);
}
console.log('SECRET_KEY 확인:', !!process.env.SECRET_KEY);
console.log('DB_HOST 확인:', process.env.DB_HOST);

// 2. 다른 시스템과 통신을 임시허용(교차출처공유)
const cors = require('cors'); // 특정 출처 주소에 요청한 내용을 허용해주기 위함.
app.use(cors());
app.use(express.json());

// 3. mysql DB정보 설정
const mysql = require('mysql'); // sql변수 생성
const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

// 4. DB접속시 에러가 나는 경우와 접속 성공시 메세지 띄우기
connection.connect((err) => {
  if(err) {
    console.log('MYSQL 연결 실패 : ', err);
    return;
  }
  console.log('MYSQL DB 연결 성공');
});

// 5. npm run dev명령어 실행시 콘솔모드에 내용 출력하기
app.listen(port, () => {
  console.log('Listening...'); // 백엔드 서버 동작중....
});

// localhost:9070
// 방법1. app
//  1) GET 조회하기 app.get 
app.get('/', (req, res) => {
  res.json('Executed from Backend');
});

// 주소창에 localhost:9070/goods
app.get('/goods', (req, res) => {
  connection.query('select * from goods order by g_code desc', (err, results) => {
    if(err) {
      console.log('쿼리문 오류 : ', err);
      res.status(500).json({err: 'DB 쿼리 오류'});
      return;
    }
    // 성공이면
    res.json(results); //json데이터 출력
  });
});

//UPDATE 해당 자료 code값을 조회하여 프론트에 출력하기
app.get(`/goods/:g_code`, (req, res) => {
  // 해당 코드값을 변수에 담는다.
  const g_code = req.params.g_code;
  // g_code에 해당하는 데이터를 조회
  connection.query(
    'select * from goods where g_code = ?',
    [g_code],
    (err, results) => {
      
      if(err) {
        console.log('조회 오류 : ',err);
        res.status(500).json({err: '상품 조회 실패'});
        return;
      }

      // 데이터 조회한 결과값이 없다면 
      if(results.length === 0) {
        res.status(404).json({error: '해당 자료가 존재하지 않습니다.'});
        return;
      }
      // 데이터가 존재하는 경우
      res.json(results[0]); // 하나만 반환
    });
}); 

app.get('/bookstore', (req, res) => {
  connection.query('select * from book_store', (err, results) => {
    if(err) {
      console.log('쿼리문 오류 : ', err);
      res.status(500).json({err: 'DB 쿼리 오류'});
      return;
    }
    res.json(results);
  });
});

// bookstore 수정 페이지 데이터 불러오기
app.get(`/bookstore/:CODE`, (req, res) => {
  const CODE = req.params.CODE;

  connection.query(
    `SELECT * FROM book_store WHERE CODE = ?`,
    [CODE],
    (err, results) => {
      if(err) {
        console.log('조회 오류 : ',err);
        res.status(500).json({err: '조회 실패'});
        return;
      }

      if(results.length === 0) {
        res.status(404).json({error: '해당 자료가 존재하지 않습니다.'});
        return;
      }
      res.json(results[0]);
    }
  )
});

app.get('/fruits', (req, res) => {
  connection.query('select * from fruits order by num desc', (err, results) => {
    if(err) {
      console.log('쿼리문 오류 : ', err);
      res.status(500).json({err: 'DB 쿼리 오류'});
      return;
    }
    res.json(results);
  });
});

// fnuits 테이블 수정 페이지 데이터 불러오기
app.get(`/fruits/:num`, (req, res) => {
  const num = req.params.num;

  connection.query(
    `SELECT * FROM fruits WHERE num = ?`,
    [num],
    (err, results) => {
      if(err) {
        console.log('조회 오류 : ',err);
        res.status(500).json({err: '조회 실패'});
        return;
      }
      if(results.length === 0) {
        res.status(404).json({error: '해당 자료가 존재하지 않습니다.'});
        return;
      }
      res.json(results[0]);
    }
  )
})

app.get('/noodle', (req, res) => {
  connection.query('select * from noodle', (err, results) => {
    if(err) {
      console.log('쿼리문 오류 : ', err);
      res.status(500).json({err: 'DB 쿼리 오류'});
      return;
    }
    res.json(results);
  });
});

app.get(`/noodle/:num`, (req, res) => {
  const num = req.params.num;

  connection.query(
    `SELECT * FROM noodle WHERE num = ?`,
    [num],
    (err, results) => {
      if(err) {
        console.log('조회 오류 : ',err);
        res.status(500).json({err: '조회 실패'});
        return;
      }
      if(results.length === 0) {
        res.status(404).json({error: '해당 자료가 존재하지 않습니다.'});
        return;
      }
      res.json(results[0]);
    }
  )
})

// 회원 수 조회
app.get('/login', (req, res) => {
  connection.query(
    'SELECT COUNT(*) AS count FROM users', // -- 여기
    (err, results) => {
      if(err) {
        console.log('쿼리문 오류 : ', err);
        return res.status(500).json({err: 'DB 쿼리 오류'});
      }
      res.json({count: results[0].count}); // -- 여기
    }
  );
});

// 회원 수 조회2
app.get('/login2', (req, res) => {
  connection.query(
    'SELECT COUNT(*) AS count FROM users2', // -- 여기
    (err, results) => {
      if(err) {
        console.log('쿼리문 오류 : ', err);
        return res.status(500).json({err: 'DB 쿼리 오류'});
      }
      res.json({count: results[0].count}); // -- 여기
    }
  );
});

// 2) POST 입력하기 INSERT INTO ~
// app.post
// 1. goods 상품 등록하기
app.post('/goods', (req, res) => {
  const {g_code, g_name, g_cost} = req.body;

  // 데이터 유효성 검사
  if(!g_code || !g_name || g_cost === '' || g_cost == null) {
    return res.status(400).json({error : '필수 항목이 누락되었습니다. 다시 확인하세요.'})
  }

  connection.query(
    `insert into goods (g_code, g_name, g_cost) values (?, ?, ?)`,
    [g_code, g_name, g_cost],
    (err, results) => {
      if(err) {
        console.log('쿼리문 오류 : ', err);
        res.status(500).json({err: 'DB 쿼리 오류'});
        return;
      }
      res.json({success:true, insertId:results.insertId});
    }
  )
})

// bookstore 상품 등록하기
app.post('/bookstore', (req, res) => {
  const {NAME, AREA1, AREA2, AREA3, BOOK_CNT, OWNER_NM, TEL_NUM} = req.body;

  if(!NAME || !AREA1 || !AREA2 || !AREA3 || BOOK_CNT === '' || BOOK_CNT == null || !OWNER_NM || !TEL_NUM) {
    return res.status(400).json({error: '필수 항목이 누락되었습니다.'});
  }
  connection.query(
    `insert into book_store (NAME, AREA1, AREA2, AREA3, BOOK_CNT, OWNER_NM, TEL_NUM) values (?, ?, ?, ?, ?, ?, ?)`,
    [NAME, AREA1, AREA2, AREA3, BOOK_CNT, OWNER_NM, TEL_NUM],
    (err, results) => {
      if(err) {
        console.log('쿼리문 오류 : ', err);
        res.status(500).json({err: 'DB 쿼리 오류'});
        return;
      }
      res.json({success:true, insertId:results.insertId});
    }
  )
});

// fruits 상품 등록하기
app.post('/fruits' , (req, res) => {
  const {name, price, color, country} = req.body;

  if(!name || price === '' || price == null || !color || !country) {
    return res.status(400).json({error : '필수 항목이 누락되었습니다.'});
  }

  connection.query(
    `INSERT INTO fruits (name, price, color, country) VALUES (?, ?, ?, ?)`,
    [name, price, color, country],
    (err, results) => {
      if(err) {
        console.log('쿼리문 오류 : ', err);
        res.status(500).json({err: 'DB 쿼리 오류'});
        return;
      }
      res.json({success:true, insertId:results.insertId});
    }
  )
});


app.post('/noodle', (req, res) => {
  const {name, company, kind, price, e_date} = req.body;

  if(!name || price === '' || price == null || !company || !kind || !e_date) {
    return res.status(400).json({error: '필수 항목이 누락되었습니다.'});
  }

  connection.query(
    `INSERT INTO noodle (name, company, kind, price, e_date) VALUES (?, ?, ?, ?, ?)`,
    [name, company, kind, price, e_date],
    (err, results) => {
      if(err) {
        console.log('쿼리문 오류 : ', err);
        res.status(500).json({err: 'DB 쿼리 오류'});
        return;
      }

      res.json({success: true, insertId: results.insertId});
    }
  )
});



// 3) DELETE 삭제하기 DELETE FROM ~
// app.delete
// goods 상품 삭제하기 - 삭제는 상품코드(g_code)를 기준으로 삭제합니다.
// 1.해당 코드번호를 받는다
app.delete('/goods/:g_code', (req, res) => {

  // 2. URL에서 g_code 값 가져오기
  const g_code = req.params.g_code;

  // 3. MySQL 데이터 삭제 쿼리
  connection.query(
    'DELETE FROM goods WHERE g_code = ?',
    [g_code],
    (err, result) => {

      // 4. 삭제 실패시
      if(err) {
        console.log('삭제 오류 : ', err);
        res.status(500).json({err: '상품 삭제 실패'});
        return;
      }
      // 5. 삭제 성공시
      res.json({success:true});
    }
  );
});

app.delete('/bookstore/:CODE', (req, res) => {

  // 2. URL에서 CODE 값 가져오기
  const CODE = req.params.CODE;

  // 3. MySQL 데이터 삭제 쿼리
  connection.query(
    'DELETE FROM book_store WHERE CODE = ?',
    [CODE],
    (err, result) => {

      // 4. 삭제 실패시
      if(err) {
        console.log('삭제 오류 : ', err);
        res.status(500).json({err: '상품 삭제 실패'});
        return;
      }
      // 5. 삭제 성공시
      res.json({success:true});
    }
  );
});

app.delete('/fruits/:num', (req, res) => {
  const num = req.params.num;
  connection.query(
    'delete from fruits where num = ?',
    [num],
    (err, result) => {
      if(err) {
        console.log('삭제 오류 : ', err);
        res.status(500).json({err: '상품 삭제 실패'});
        return; 
      }
      res.json({success:true});
    }
  );
});


app.delete('/noodle/:num', (req, res) => {
  const num = req.params.num;
  connection.query(
    'delete from noodle where num = ?',
    [num],
    (err, result) => {
      if(err) {
        console.log('삭제 오류 : ', err);
        res.status(500).json({err: '상품 삭제 실패'});
        return;
      }
      res.json({success:true});
    } 
  );
});

// 4) PUT 수정하기 UPDATE ~
// app.put 
// goods 상품 수정
app.put('/goods/:g_code', (req, res) => {
  const g_code = req.params.g_code;
  const {g_name, g_cost} = req.body;

  if(!g_name || g_cost === '' || g_cost == null) {
    return res.status(400).json({error: '필수 항목이 누락되었습니다.'});
  }

  connection.query(
    `UPDATE goods SET g_name = ?, g_cost = ? WHERE g_code = ?`,
    [g_name, g_cost, g_code],
    (err, result) => {
      if(err) {
        console.log('수정 오류 :', err);
        res.status(500).json({error : '상품 수정 실패'});
        return;
      }

      res.json({success:true});
    }
  );
});

// bookstore 수정하기
app.put('/bookstore/:CODE', (req, res) => {
  const CODE = req.params.CODE;
  const {NAME, AREA1, AREA2, AREA3, BOOK_CNT, OWNER_NM, TEL_NUM} =req.body;

  if(!NAME || !AREA1 || !AREA2 || !AREA3 || BOOK_CNT === '' || BOOK_CNT == null || !OWNER_NM || !TEL_NUM) {
    return res.status(400).json({error: '필수 항목이 누락되었습니다.'});
  }

  connection.query(
    `UPDATE book_store SET NAME = ?, AREA1 = ?, AREA2 = ?, AREA3 = ?, BOOK_CNT = ?, OWNER_NM = ?, TEL_NUM = ? WHERE CODE = ?`,
    [NAME, AREA1, AREA2, AREA3, BOOK_CNT, OWNER_NM, TEL_NUM, CODE],
    (err, results) => {
      if(err) {
        console.log('수정 오류 : ', err);
        res.status(500).json({error : '수정 실패'});
        return;
      }
      res.json({success:true});
    }
  )
});

// fruits 수정하기
app.put('/fruits/:num', (req, res) => {
  const num = req.params.num;
  const {name, price, color, country} = req.body;

  if(!name || price === '' || price == null || !color || !country) {
    return res.status(400).json({error: '필수 항목이 누락되었습니다.'});
  }

  connection.query(
    `UPDATE fruits SET name = ?, price = ?, color = ?, country = ?,reg_date = NOW() WHERE num = ?`,
    [name, price, color, country, num],
    (err, results) => {
      if(err) {
        console.log('수정 오류 : ', err);
        res.status(500).json({error : '수정 실패'});
        return;
      }      
      res.json({success:true});
    }
  )
})

// noodle 수정하기
app.put('/noodle/:num', (req, res) => {
  const num = req.params.num;
  const {name, company, kind, price, e_date} = req.body;

  if(!name || !company || !kind || price === '' || price == null || !e_date) {
    return res.status(400).json({error: '필수 항목이 누락되었습니다.'});
  }

  connection.query(
    `UPDATE noodle SET name = ?, company = ?, kind = ?, price = ?, e_date = ? WHERE num = ?`,
    [name, company, kind, price, e_date, num],
    (err, result) => {
      if(err) {
        console.log('수정 오류 : ', err);
        res.status(500).json({error: '수정 실패'});
        return;
      }
      if(result.affectedRows === 0) {
        return res.status(404).json({error: '해당 자료가 존재하지 않습니다.'});
      }
      res.json({success: true});
    }
  );
});

// 회원가입 처리
app.post('/register', async(req, res) => {
  const {username, password} = req.body; // 프론트엔드에서 념겨준 id, password 받기위한 변수

  const hash = await bcrypt.hash(password, 10); //패스워드 hash암호화 시켜서 다시 저장

  // db에 데이터 입력을 위한 쿼리문 작성
  connection.query(
    'INSERT INTO users (username, password) values (?, ?)',
    [username, hash],
    (err) => {
      // 실패시
      if(err) {
        if(err.code == 'ER_DUP_ENTRY'){
          return res.status(400).json({error : '이미 존재하는 아이디입니다.'});
        }
        return res.status(500).json({err : '회원가입 실패'});
      }
      // 성공시
      res.json({success:true});
    }
  )
});

//로그인 처리
app.post('/login', (req, res) => {
  //프론트에서 넘겨받은 body값 변수에 각각 저장
  const {username, password} = req.body;

  // 필수값 유효성 검사
  if(!username || !username.trim() || !password || !password.trim()) {
    return res.status(400).json({error : '아이디와 비밀번호를 모두 입력해 주세요.'});
  }

  // sql쿼리문을 작성하여 데이터가 일치하는지 조회
  connection.query(
    `SELECT * FROM users WHERE username = ?`,
    [username.trim()],
    async(err, result) => {
      // 일치하는 자료가 없는 경우
      if(err||result.length===0) {
        return res.status(401).json({error : '아이디 또는 비밀번호가 틀렸습니다.'});
      }

      try {
        const user = result[0]; // 조회된 첫번째 데이터
        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch) {
          return res.status(401).json({error : '아이디 또는 비밀번호가 틀립니다.'});
        }

        // 위 과정에서 id와 pw가 일치하면 토큰을 생성 (1시간)
        const token = jwt.sign({id:user.id, username:username.trim()},
          SECRET_KEY, {expiresIn:'1h'});

        res.json({token});
      } catch(error) {
        console.log('로그인 처리 오류 : ', error);
        return res.status(500).json({error : '서버 오류가 발생하였습니다.'});
      }
    }
  );
});

// 회원가입2 처리
app.post('/register2', async(req, res) => {
  const {username, password, tel, email} = req.body;
  // 유효성검사
  if(!username || !username.trim() || !password || !password.trim() || !tel || !email) {
    return res.status(400).json({error : '모든 필수 항목을 입력해 주세요.'});
  }

  // 성공시
  try {
    const hash = await bcrypt.hash(password, 10); // 패스워드를 hash 암호화함.

    connection.query(
      `INSERT INTO users2 (username, password, tel, email) VALUES (?, ?, ?, ?)`,
      [username.trim(), hash, tel, email],
      (err) => {
        if(err) {
          if(err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({error : '이미 존재하는 아이디입니다.'});
          }
          return res.status(500).json({error : '회원가입 실패'});
        }
        res.json({success:true});
      }
    )
  }

  // 실패시
  catch(error){
    console.log('비밀번호 해시 오류 : ', error);
    return res.status(500).json({error : '서버 오류가 발생하였습니다.'});
  }
})

// 로그인2 처리
app.post('/login2', (req, res) => {
  const {username, password} = req.body;

  // 필수값 유효성 검사
  if(!username || !username.trim() || !password || !password.trim()) {
    return res.status(400).json({error : '아이디와 비밀번호를 모두 입력해 주세요.'});
  }

  connection.query(
    `SELECT * FROM users2 WHERE username = ?`,
    [username.trim()],
    async(err, result) => {
      if(err||result.length===0) {
        return res.status(401).json({error : '아이디 또는 비밀번호가 틀렸습니다.'});
      }

      try {
        const user = result[0]; // 존재하는 데이터 담기
        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch) {
          return res.status(401).json({error : '아이디 또는 비밀번호가 틀립니다.'});
        }

        const token = jwt.sign({id:user.id, username:username.trim()},
          SECRET_KEY, {expiresIn: '1h'});

        res.json({token});
      } catch(error) {
        console.log('로그인2 처리 오류 : ', error);
        return res.status(500).json({error : '서버 오류가 발생하였습니다.'});
      }
    }
  )
})



app.post('/api/question', (req, res) => {
  const {name, phone, email, content} = req.body;

  if(!name || !phone || !email || !content) {
    return res.status(400).json({error : '필수 항목이 누락되었습니다.'});
  }

  connection.query(
    `insert into question (name, phone, email, content) values (?, ?, ?, ?)`,
    [name, phone, email, content],
    (err, result) => {
      if(err){
        console.log('DB 입력 오류 : ', err);
        res.status(400).json({error: '문의사항 글 등록 실패'});
        return;
      }
      res.send('문의사항 등록완료');
    }
  )
})

app.get('/api/question', (req,res) => {

  connection.query(
    'select * from question order by id desc',
    (err, result) => {
      if(err){
        console.log('쿼리문 오류', err)
        res.status(500).json({err : '쿼리문 오류'})
        return
      }
      res.json(result)
    }
  )
})