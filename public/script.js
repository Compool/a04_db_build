document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    const messageDiv = document.getElementById('message');
    const usersTableBody = document.getElementById('usersTableBody');
    const refreshBtn = document.getElementById('refreshBtn');
    const deleteBtn = document.getElementById('deleteBtn');
    const selectAllCheckbox = document.getElementById('selectAll');

    // API 기본 주소 (Live Server 등 다른 포트에서 열렸을 경우 localhost:3001 사용, 아니면 상대경로)
    const API_BASE = (window.location.port === '5500' || window.location.protocol === 'file:')
        ? 'http://localhost:3001/api'
        : '/api';

    // 서버로부터 회원 목록을 가져와서 화면에 표시하는 함수 (SELECT)
    const fetchUsers = async () => {
        try {
            const response = await fetch(`${API_BASE}/users`);
            if (!response.ok) throw new Error('네트워크 응답이 실패했습니다.');
            
            const users = await response.json();
            renderUsers(users);
        } catch (error) {
            console.error('회원 목록 조회 중 에러:', error);
            showError('회원 목록을 불러오는 중 오류가 발생했습니다.');
        }
    };

    // 테이블에 데이터 렌더링
    const renderUsers = (users) => {
        usersTableBody.innerHTML = '';
        
        if (users.length === 0) {
            usersTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #94a3b8; padding: 2rem;">아직 가입된 회원이 없습니다.</td></tr>';
            return;
        }

        users.forEach(user => {
            const tr = document.createElement('tr');
            
            // 날짜 포맷팅 변환 (예: 2026. 7. 26. 오후 2:30:00)
            const date = new Date(user.created_at);
            const formattedDate = date.toLocaleString('ko-KR');

            tr.innerHTML = `
                <td style="text-align: center;"><input type="checkbox" class="user-checkbox" value="${user.user_id}"></td>
                <td>${user.user_id}</td>
                <td>${user.email}</td>
                <td>${formattedDate}</td>
            `;
            usersTableBody.appendChild(tr);
        });
        
        // 데이터가 렌더링될 때 전체 선택 체크박스 초기화
        if (selectAllCheckbox) selectAllCheckbox.checked = false;
    };

    // 회원가입 폼 제출 이벤트 처리 (INSERT)
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // 기본 폼 제출 동작 방지
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const submitBtn = registerForm.querySelector('button[type="submit"]');

        submitBtn.disabled = true;
        submitBtn.textContent = '처리 중...';
        messageDiv.className = 'message';
        messageDiv.textContent = '';

        try {
            // POST 요청을 통해 데이터베이스에 회원 등록
            const response = await fetch(`${API_BASE}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                showMessage(data.message, 'success');
                registerForm.reset(); // 입력 폼 초기화
                fetchUsers(); // 새 회원 등록 시 목록 바로 새로고침
            } else {
                showMessage(data.error || '회원가입에 실패했습니다.', 'error');
            }
        } catch (error) {
            console.error('회원가입 에러:', error);
            showMessage('서버 통신 중 오류가 발생했습니다.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = '가입하기';
        }
    });

    // 새로고침 버튼 클릭 시
    refreshBtn.addEventListener('click', fetchUsers);

    // 전체 선택 체크박스 이벤트
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', (e) => {
            const checkboxes = usersTableBody.querySelectorAll('.user-checkbox');
            checkboxes.forEach(cb => {
                cb.checked = e.target.checked;
            });
        });
    }

    // 선택 회원 삭제 이벤트
    if (deleteBtn) {
        deleteBtn.addEventListener('click', async () => {
            const checkedBoxes = usersTableBody.querySelectorAll('.user-checkbox:checked');
            if (checkedBoxes.length === 0) {
                alert('삭제할 회원을 선택해주세요.');
                return;
            }

            if (!confirm(`선택한 ${checkedBoxes.length}명의 회원을 삭제하시겠습니까?`)) {
                return;
            }

            const ids = Array.from(checkedBoxes).map(cb => cb.value);

            try {
                const response = await fetch(`${API_BASE}/users`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ ids })
                });

                const data = await response.json();

                if (response.ok) {
                    alert(data.message);
                    fetchUsers();
                } else {
                    alert(data.error || '삭제에 실패했습니다.');
                }
            } catch (error) {
                console.error('회원 삭제 에러:', error);
                alert('서버 통신 중 오류가 발생했습니다.');
            }
        });
    }

    // 메시지 표시 헬퍼 함수
    const showMessage = (msg, type) => {
        messageDiv.textContent = msg;
        messageDiv.className = `message ${type}`;
        
        // 5초 후 메시지 숨김 처리
        setTimeout(() => {
            if (messageDiv.textContent === msg) {
                messageDiv.textContent = '';
                messageDiv.className = 'message';
            }
        }, 5000);
    };
    
    const showError = (msg) => showMessage(msg, 'error');

    // 초기 화면 로드 시 회원 목록 불러오기
    fetchUsers();
});
